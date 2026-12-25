use agy_prism::builder::{build_payload, list_themes};
use agy_prism::cdp::{decode_chunked, filter_antigravity_pages, CdpTarget};
use agy_prism::config::{migrate_config, read_config, restore_config_backup, write_config_atomic};
use agy_prism::media::{is_allowed_host, is_allowed_origin, is_safe_relative, sanitize_filename, spawn_media_server, validate_upload_bytes};
use agy_prism::paths::AppPaths;
use serde_json::json;
use std::fs;
use std::io::{Read, Write};
use std::net::TcpStream;
use std::path::Path;
use std::time::Duration;

#[test]
fn builds_clean_payload_with_zero_has_and_zero_live_blur() {
    let paths = AppPaths::discover(Some(Path::new(env!("CARGO_MANIFEST_DIR"))));
    let stats = build_payload(&paths).expect("build should pass");
    assert!(stats.theme_count >= 7);
    assert_eq!(stats.has_selectors, 0);
    assert_eq!(stats.live_blur_rules, 0);
    let bundle = fs::read_to_string(&paths.payload_js).unwrap();
    assert!(bundle.contains("__AGY_PRISM_COLOR__"));
    assert!(bundle.contains("mochi-cat"));
    assert!(bundle.contains("pixel-bot"));
    assert!(bundle.contains("enabled: false"));
}

#[test]
fn lists_dark_light_and_auto_presets() {
    let paths = AppPaths::discover(Some(Path::new(env!("CARGO_MANIFEST_DIR"))));
    let themes = list_themes(&paths).unwrap();
    assert!(themes.iter().any(|(_, m, _)| m == "dark"));
    assert!(themes.iter().any(|(_, m, _)| m == "light"));
    assert!(themes.iter().any(|(_, m, _)| m == "auto"));
}

#[test]
fn filters_only_antigravity_ui_targets() {
    let targets = vec![
        CdpTarget { id: "1".into(), target_type: "page".into(), title: "Antigravity".into(), url: "https://127.0.0.1:53265/".into(), web_socket_debugger_url: "ws://127.0.0.1:9222/1".into() },
        CdpTarget { id: "2".into(), target_type: "page".into(), title: "Vite".into(), url: "http://127.0.0.1:5173/".into(), web_socket_debugger_url: "ws://127.0.0.1:9222/2".into() },
        CdpTarget { id: "3".into(), target_type: "page".into(), title: "DevTools".into(), url: "devtools://inspector.html".into(), web_socket_debugger_url: "ws://127.0.0.1:9222/3".into() },
    ];
    let filtered = filter_antigravity_pages(targets);
    assert_eq!(filtered.len(), 1);
    assert_eq!(filtered[0].id, "1");
}

#[test]
fn decodes_chunked_http_body() {
    assert_eq!(decode_chunked(b"5\r\nhello\r\n6\r\n world\r\n0\r\n\r\n").unwrap(), b"hello world");
}

#[test]
fn security_path_origin_and_magic_checks() {
    assert!(!is_safe_relative("../secret.txt"));
    assert!(!is_safe_relative("%2e%2e/secret.txt"));
    assert!(!is_safe_relative("/etc/passwd"));
    assert!(!is_safe_relative("C:\\Windows\\win.ini"));
    assert!(is_safe_relative("wallpapers/bg.webp"));
    assert_eq!(sanitize_filename("../../Evil Script.PNG"), "evil-script.png");

    assert!(is_allowed_host(Some("127.0.0.1:47921")));
    assert!(is_allowed_host(Some("localhost:47921")));
    assert!(is_allowed_host(Some("[::1]:47921")));
    assert!(!is_allowed_host(None));
    assert!(!is_allowed_host(Some("evil.example.com:47921")));

    assert!(is_allowed_origin(None));
    assert!(is_allowed_origin(Some("http://127.0.0.1:53265")));
    assert!(!is_allowed_origin(Some("null")));
    assert!(!is_allowed_origin(Some("https://evil.example.com")));

    assert!(validate_upload_bytes("png", &[0x89, b'P', b'N', b'G', 0x0D, 0x0A, 0x1A, 0x0A]).is_ok());
    assert!(validate_upload_bytes("png", b"not-a-png").is_err());
    assert!(validate_upload_bytes("svg", b"<svg><script>alert(1)</script></svg>").is_err());
    assert!(validate_upload_bytes("svg", b"<svg onload=\"alert(1)\"></svg>").is_err());
    assert!(validate_upload_bytes("svg", b"<svg><foreignObject></foreignObject></svg>").is_err());
    assert!(validate_upload_bytes("svg", b"<svg xmlns='http://www.w3.org/2000/svg'></svg>").is_ok());
    assert!(validate_upload_bytes("exe", b"MZ").is_err());
}

#[test]
fn atomic_config_migration_and_backup_restore() {
    let dir = std::env::temp_dir().join("agy-prism-test-cfg-v2");
    let _ = fs::create_dir_all(&dir);
    let path = dir.join("prism-config.json");
    let v1 = json!({
        "theme": "Prism Aurora",
        "glowStrength": 99.0,
        "glassAlpha": -1.0,
        "wallpaperMode": "invalid",
        "companion": { "scale": 10.0, "opacity": 0.0 }
    });
    let migrated = migrate_config(v1);
    assert_eq!(migrated["schemaVersion"], 3);
    assert_eq!(migrated["performanceMode"], "balanced");
    assert_eq!(migrated["intelligenceEnabled"], false);
    assert_eq!(migrated["glowStrength"], 1.0);
    assert_eq!(migrated["glassAlpha"], 0.15);
    assert_eq!(migrated["wallpaperMode"], "gradient");
    assert_eq!(migrated["companion"]["enabled"], false);
    assert_eq!(migrated["companion"]["scale"], 1.8);
    assert_eq!(migrated["companion"]["opacity"], 0.2);
    write_config_atomic(&path, &migrated).unwrap();
    write_config_atomic(&path, &json!({ "theme": "Prism Linen" })).unwrap();
    assert!(restore_config_backup(&path).unwrap());
    assert_eq!(read_config(&path)["theme"], "Prism Aurora");
    let _ = fs::remove_dir_all(&dir);
}

#[test]
fn media_server_range_206_and_auth_enforcement() {
    let dir = std::env::temp_dir().join("agy-prism-test-media-v2");
    let user_media = dir.join("themes").join("user-media");
    let _ = fs::create_dir_all(&user_media);
    fs::write(user_media.join("clip.mp4"), b"0123456789ABCDEF").unwrap();
    let paths = AppPaths::discover(Some(&dir));
    let port = spawn_media_server(paths, 0, "secret-tok".into()).unwrap();

    // Range 206 check
    let mut s = TcpStream::connect(("127.0.0.1", port)).unwrap();
    s.set_read_timeout(Some(Duration::from_secs(2))).unwrap();
    s.write_all(b"GET /user-media/clip.mp4 HTTP/1.1\r\nHost: 127.0.0.1\r\nRange: bytes=2-5\r\nConnection: close\r\n\r\n").unwrap();
    let mut r1 = String::new();
    s.read_to_string(&mut r1).unwrap();
    assert!(r1.contains("206 Partial Content"));
    assert!(r1.ends_with("2345"));

    // Unauthorized POST /delete-media must return 401
    let mut s2 = TcpStream::connect(("127.0.0.1", port)).unwrap();
    s2.set_read_timeout(Some(Duration::from_secs(2))).unwrap();
    let body = r#"{"url":"user-media/clip.mp4"}"#;
    let req = format!("POST /delete-media HTTP/1.1\r\nHost: 127.0.0.1\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}", body.len());
    s2.write_all(req.as_bytes()).unwrap();
    let mut r2 = String::new();
    s2.read_to_string(&mut r2).unwrap();
    assert!(r2.contains("401 Unauthorized"));

    let _ = fs::remove_dir_all(&dir);
}
