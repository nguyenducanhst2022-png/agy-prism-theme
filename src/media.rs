use crate::config::log_structured;
use crate::now_unix_secs;
use crate::paths::AppPaths;
use crate::Result;
use base64::{engine::general_purpose::STANDARD, Engine as _};
use serde_json::{json, Value};
use std::fs::{self, File};
use std::io::{Read, Seek, SeekFrom, Write};
use std::net::{TcpListener, TcpStream};
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::thread;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

const MAX_SVG_BYTES: usize = 512 * 1024;
const MAX_IMAGE_BYTES: usize = 16 * 1024 * 1024;
const MAX_VIDEO_BYTES: usize = 64 * 1024 * 1024;

pub fn generate_session_token() -> String {
    let mut buf = [0u8; 16];
    #[cfg(unix)]
    {
        if let Ok(mut f) = File::open("/dev/urandom") {
            let _ = f.read_exact(&mut buf);
        }
    }
    #[cfg(windows)]
    {
        #[link(name = "advapi32")]
        extern "system" {
            fn SystemFunction036(buf: *mut u8, len: u32) -> u8;
        }
        unsafe {
            let _ = SystemFunction036(buf.as_mut_ptr(), buf.len() as u32);
        }
    }
    if buf.iter().all(|&b| b == 0) {
        let nanos = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_nanos())
            .unwrap_or(0);
        let pid = std::process::id() as u128;
        let mixed = nanos ^ (pid << 64) ^ 0xA5A5_5A5A_1234_5678u128;
        buf = mixed.to_be_bytes();
    }
    buf.iter().map(|b| format!("{b:02x}")).collect()
}

fn mime_for(path: &Path) -> &'static str {
    match path
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_ascii_lowercase()
        .as_str()
    {
        "mp4" => "video/mp4",
        "webm" => "video/webm",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "webp" => "image/webp",
        "gif" => "image/gif",
        "svg" => "image/svg+xml",
        "js" => "application/javascript; charset=utf-8",
        "json" => "application/json; charset=utf-8",
        _ => "application/octet-stream",
    }
}

pub fn percent_decode(input: &str) -> Option<String> {
    let bytes = input.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' {
            if i + 2 >= bytes.len() {
                return None;
            }
            let hex = std::str::from_utf8(&bytes[i + 1..i + 3]).ok()?;
            let val = u8::from_str_radix(hex, 16).ok()?;
            out.push(val);
            i += 3;
        } else {
            out.push(bytes[i]);
            i += 1;
        }
    }
    String::from_utf8(out).ok()
}

pub fn is_safe_relative(raw: &str) -> bool {
    let Some(decoded) = percent_decode(raw) else {
        return false;
    };
    if decoded.is_empty()
        || decoded.contains('\0')
        || decoded.contains("..")
        || decoded.contains('\\')
        || decoded.starts_with('/')
        || decoded.contains(':')
    {
        return false;
    }
    true
}

fn safe_join(base: &Path, rel: &str) -> Option<PathBuf> {
    if !is_safe_relative(rel) {
        return None;
    }
    let decoded = percent_decode(rel)?;
    let full = base.join(&decoded);
    let canon_base = fs::canonicalize(base).ok()?;
    let canon_full = fs::canonicalize(&full).ok()?;
    if canon_full.starts_with(&canon_base) && canon_full.is_file() {
        Some(canon_full)
    } else {
        None
    }
}

pub fn is_allowed_host(host: Option<&str>) -> bool {
    let Some(h) = host else {
        return false;
    };
    let low = h.trim().to_ascii_lowercase();
    let host_only = if let Some(rest) = low.strip_prefix('[') {
        rest.split(']').next().unwrap_or("")
    } else {
        low.split(':').next().unwrap_or("")
    };
    matches!(host_only, "127.0.0.1" | "localhost" | "::1")
}

pub fn is_allowed_origin(origin: Option<&str>) -> bool {
    let Some(o) = origin else {
        return true;
    };
    let low = o.trim().to_ascii_lowercase();
    low.starts_with("http://127.0.0.1:")
        || low.starts_with("https://127.0.0.1:")
        || low.starts_with("http://localhost:")
        || low.starts_with("https://localhost:")
        || low == "http://127.0.0.1"
        || low == "https://127.0.0.1"
        || low == "http://localhost"
        || low == "https://localhost"
        || low.starts_with("vscode-file://")
}

pub fn validate_upload_bytes(ext: &str, bytes: &[u8]) -> std::result::Result<(), &'static str> {
    match ext {
        "png" => {
            if bytes.len() > MAX_IMAGE_BYTES { return Err("PNG exceeds 16 MB"); }
            if !bytes.starts_with(&[0x89, b'P', b'N', b'G', 0x0D, 0x0A, 0x1A, 0x0A]) {
                return Err("Invalid PNG magic bytes");
            }
        }
        "jpg" | "jpeg" => {
            if bytes.len() > MAX_IMAGE_BYTES { return Err("JPEG exceeds 16 MB"); }
            if !bytes.starts_with(&[0xFF, 0xD8, 0xFF]) {
                return Err("Invalid JPEG magic bytes");
            }
        }
        "gif" => {
            if bytes.len() > MAX_IMAGE_BYTES { return Err("GIF exceeds 16 MB"); }
            if !(bytes.starts_with(b"GIF87a") || bytes.starts_with(b"GIF89a")) {
                return Err("Invalid GIF magic bytes");
            }
        }
        "webp" => {
            if bytes.len() > MAX_IMAGE_BYTES { return Err("WebP exceeds 16 MB"); }
            if bytes.len() < 12 || &bytes[0..4] != b"RIFF" || &bytes[8..12] != b"WEBP" {
                return Err("Invalid WebP magic bytes");
            }
        }
        "svg" => {
            if bytes.len() > MAX_SVG_BYTES { return Err("SVG exceeds 512 KB"); }
            let txt = std::str::from_utf8(bytes).map_err(|_| "SVG must be UTF-8")?;
            let low = txt.to_ascii_lowercase();
            let forbidden = [
                "<script",
                "<!doctype",
                "javascript:",
                "<foreignobject",
                "<iframe",
                "<embed",
                "<object",
                "data:text/html",
                "onload=",
                "onerror=",
                "onclick=",
                "onmouseover=",
                "onanimationstart=",
                "xlink:href=\"http",
                "xlink:href='http",
            ];
            if !low.contains("<svg") || forbidden.iter().any(|p| low.contains(p)) {
                return Err("Unsafe or invalid SVG content");
            }
        }
        "mp4" => {
            if bytes.len() > MAX_VIDEO_BYTES { return Err("MP4 exceeds 64 MB"); }
            if bytes.len() < 12 || &bytes[4..8] != b"ftyp" {
                return Err("Invalid MP4 signature");
            }
        }
        "webm" => {
            if bytes.len() > MAX_VIDEO_BYTES { return Err("WebM exceeds 64 MB"); }
            if !bytes.starts_with(&[0x1A, 0x45, 0xDF, 0xA3]) {
                return Err("Invalid WebM signature");
            }
        }
        _ => return Err("Unsupported media extension"),
    }
    Ok(())
}

fn cors_origin_header(origin: Option<&str>) -> String {
    match origin {
        Some(o) if is_allowed_origin(Some(o)) => o.trim().to_string(),
        _ => "http://127.0.0.1".to_string(),
    }
}

fn send_json(stream: &mut TcpStream, status: &str, origin: Option<&str>, body: &Value) {
    let data = body.to_string();
    let allow = cors_origin_header(origin);
    let resp = format!(
        "HTTP/1.1 {status}\r\nContent-Type: application/json\r\nX-Content-Type-Options: nosniff\r\nAccess-Control-Allow-Origin: {allow}\r\nAccess-Control-Allow-Headers: Content-Type, X-Prism-Token\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{data}",
        data.len()
    );
    let _ = stream.write_all(resp.as_bytes());
}

fn serve_file(stream: &mut TcpStream, path: &Path, origin: Option<&str>, range_hdr: Option<&str>) {
    let Ok(mut f) = File::open(path) else {
        send_json(stream, "404 Not Found", origin, &json!({ "error": "Not found" }));
        return;
    };
    let Ok(meta) = f.metadata() else {
        send_json(stream, "500 Internal Server Error", origin, &json!({ "error": "Stat failed" }));
        return;
    };
    let total = meta.len();
    let mime = mime_for(path);
    let allow = cors_origin_header(origin);

    if let Some(rh) = range_hdr.and_then(|s| s.strip_prefix("bytes=")) {
        if let Some((a, b)) = rh.split_once('-') {
            let start = a.trim().parse::<u64>().unwrap_or(0);
            let end = b
                .trim()
                .parse::<u64>()
                .ok()
                .unwrap_or_else(|| total.saturating_sub(1))
                .min(total.saturating_sub(1));
            if start <= end && start < total {
                let len = end - start + 1;
                let hdr = format!(
                    "HTTP/1.1 206 Partial Content\r\nContent-Type: {mime}\r\nX-Content-Type-Options: nosniff\r\nAccept-Ranges: bytes\r\nContent-Range: bytes {start}-{end}/{total}\r\nContent-Length: {len}\r\nAccess-Control-Allow-Origin: {allow}\r\nCache-Control: public, max-age=86400\r\nConnection: close\r\n\r\n"
                );
                let _ = stream.write_all(hdr.as_bytes());
                let _ = f.seek(SeekFrom::Start(start));
                let mut left = len;
                let mut buf = [0u8; 64 * 1024];
                while left > 0 {
                    let take = (buf.len() as u64).min(left) as usize;
                    match f.read(&mut buf[..take]) {
                        Ok(0) | Err(_) => break,
                        Ok(n) => {
                            if stream.write_all(&buf[..n]).is_err() {
                                break;
                            }
                            left -= n as u64;
                        }
                    }
                }
                return;
            }
        }
    }

    let hdr = format!(
        "HTTP/1.1 200 OK\r\nContent-Type: {mime}\r\nX-Content-Type-Options: nosniff\r\nAccept-Ranges: bytes\r\nContent-Length: {total}\r\nAccess-Control-Allow-Origin: {allow}\r\nCache-Control: public, max-age=86400\r\nConnection: close\r\n\r\n"
    );
    let _ = stream.write_all(hdr.as_bytes());
    let mut buf = [0u8; 64 * 1024];
    loop {
        match f.read(&mut buf) {
            Ok(0) | Err(_) => break,
            Ok(n) => {
                if stream.write_all(&buf[..n]).is_err() {
                    break;
                }
            }
        }
    }
}

pub fn sanitize_filename(name: &str) -> String {
    let base = name.rsplit(['/', '\\']).next().unwrap_or("media");
    let cleaned: String = base
        .chars()
        .map(|c| {
            if c.is_ascii_alphanumeric() || c == '.' || c == '-' {
                c.to_ascii_lowercase()
            } else {
                '-'
            }
        })
        .collect();
    let trimmed = cleaned.trim_matches('.').trim_matches('-');
    if trimmed.is_empty() {
        "media.bin".into()
    } else {
        trimmed.to_string()
    }
}

fn header_value<'a>(headers: &'a str, key: &str) -> Option<&'a str> {
    headers.lines().find_map(|l| {
        let (k, v) = l.split_once(':')?;
        k.trim().eq_ignore_ascii_case(key).then(|| v.trim())
    })
}

fn constant_time_eq(a: &str, b: &str) -> bool {
    if a.len() != b.len() {
        return false;
    }
    a.bytes()
        .zip(b.bytes())
        .fold(0u8, |acc, (x, y)| acc | (x ^ y))
        == 0
}

fn handle_client(mut stream: TcpStream, paths: &AppPaths, token: &str) {
    let _ = stream.set_read_timeout(Some(Duration::from_secs(5)));
    let _ = stream.set_write_timeout(Some(Duration::from_secs(10)));

    let mut raw = Vec::with_capacity(4096);
    let mut tmp = [0u8; 4096];
    let hdr_end = loop {
        match stream.read(&mut tmp) {
            Ok(0) | Err(_) => return,
            Ok(n) => {
                raw.extend_from_slice(&tmp[..n]);
                if let Some(pos) = raw.windows(4).position(|w| w == b"\r\n\r\n") {
                    break pos;
                }
                if raw.len() > 64 * 1024 {
                    return;
                }
            }
        }
    };

    let headers = String::from_utf8_lossy(&raw[..hdr_end]).into_owned();
    let mut lines = headers.lines();
    let req_line = lines.next().unwrap_or("");
    let mut parts = req_line.split_whitespace();
    let method = parts.next().unwrap_or("");
    let target = parts.next().unwrap_or("/");
    let path_only = target.split('?').next().unwrap_or("/");
    let host = header_value(&headers, "host");
    let origin = header_value(&headers, "origin");

    if !is_allowed_host(host) {
        send_json(&mut stream, "403 Forbidden", origin, &json!({ "error": "Host rejected" }));
        return;
    }

    if !is_allowed_origin(origin) {
        send_json(&mut stream, "403 Forbidden", origin, &json!({ "error": "Origin rejected" }));
        return;
    }

    if method == "OPTIONS" {
        send_json(&mut stream, "204 No Content", origin, &json!({}));
        return;
    }

    let range_hdr = header_value(&headers, "range");
    let content_length = header_value(&headers, "content-length")
        .and_then(|v| v.parse::<usize>().ok())
        .unwrap_or(0);

    if method == "GET" && path_only == "/health" {
        send_json(
            &mut stream,
            "200 OK",
            origin,
            &json!({ "ok": true, "service": "agy-prism-media", "authRequired": true }),
        );
        return;
    }

    if method == "GET" && path_only == "/media-list" {
        let mut images = Vec::new();
        let mut videos = Vec::new();
        if let Ok(rd) = fs::read_dir(&paths.user_media_dir) {
            for ent in rd.flatten() {
                let p = ent.path();
                if !p.is_file() { continue; }
                let fname = ent.file_name().to_string_lossy().into_owned();
                if fname.starts_with('.') { continue; }
                let ext = p.extension().and_then(|e| e.to_str()).unwrap_or("").to_ascii_lowercase();
                let item = json!({ "name": fname, "url": format!("user-media/{fname}") });
                if matches!(ext.as_str(), "mp4" | "webm") {
                    videos.push(item);
                } else if matches!(ext.as_str(), "png" | "jpg" | "jpeg" | "webp" | "gif" | "svg") {
                    images.push(item);
                }
            }
        }
        send_json(&mut stream, "200 OK", origin, &json!({ "images": images, "videos": videos }));
        return;
    }

    if method == "GET" {
        if let Some(rel) = path_only.strip_prefix("/user-media/") {
            if let Some(file) = safe_join(&paths.user_media_dir, rel) {
                serve_file(&mut stream, &file, origin, range_hdr);
                return;
            }
        } else if let Some(rel) = path_only.strip_prefix("/assets/") {
            if let Some(file) = safe_join(&paths.assets_dir, rel) {
                serve_file(&mut stream, &file, origin, range_hdr);
                return;
            }
        }
        send_json(&mut stream, "404 Not Found", origin, &json!({ "error": "File not found" }));
        return;
    }

    if method == "POST" && (path_only == "/upload" || path_only == "/delete-media") {
        let supplied = header_value(&headers, "x-prism-token").unwrap_or("");
        if !constant_time_eq(supplied, token) {
            log_structured(paths, "warn", "media-auth-denied", path_only);
            send_json(&mut stream, "401 Unauthorized", origin, &json!({ "error": "Invalid X-Prism-Token" }));
            return;
        }

        let _ = stream.set_read_timeout(Some(Duration::from_secs(30)));
        let max_body = MAX_VIDEO_BYTES * 2;
        if content_length > max_body {
            send_json(&mut stream, "413 Payload Too Large", origin, &json!({ "error": "Payload too large" }));
            return;
        }
        let mut body = raw[hdr_end + 4..].to_vec();
        if body.len() > content_length {
            body.truncate(content_length);
        }
        while body.len() < content_length {
            let need = content_length - body.len();
            let take = tmp.len().min(need);
            match stream.read(&mut tmp[..take]) {
                Ok(0) | Err(_) => break,
                Ok(n) => body.extend_from_slice(&tmp[..n]),
            }
        }
        let Ok(payload) = serde_json::from_slice::<Value>(&body) else {
            send_json(&mut stream, "400 Bad Request", origin, &json!({ "error": "Invalid JSON" }));
            return;
        };

        if path_only == "/delete-media" {
            let url = payload.get("url").and_then(Value::as_str).unwrap_or("");
            if let Some(rel) = url.strip_prefix("user-media/") {
                if let Some(file) = safe_join(&paths.user_media_dir, rel) {
                    let _ = fs::remove_file(file);
                    log_structured(paths, "info", "media-deleted", rel);
                    send_json(&mut stream, "200 OK", origin, &json!({ "ok": true }));
                    return;
                }
            }
            send_json(&mut stream, "404 Not Found", origin, &json!({ "error": "Media not found" }));
            return;
        }

        let name = sanitize_filename(payload.get("name").and_then(Value::as_str).unwrap_or("upload.bin"));
        let ext = name.rsplit('.').next().unwrap_or("").to_ascii_lowercase();
        let data_url = payload.get("dataUrl").and_then(Value::as_str).unwrap_or("");
        let Some((_, b64)) = data_url.split_once(";base64,") else {
            send_json(&mut stream, "400 Bad Request", origin, &json!({ "error": "Expected base64 dataUrl" }));
            return;
        };
        let Ok(bytes) = STANDARD.decode(b64.trim()) else {
            send_json(&mut stream, "400 Bad Request", origin, &json!({ "error": "Invalid base64" }));
            return;
        };
        if let Err(msg) = validate_upload_bytes(&ext, &bytes) {
            log_structured(paths, "warn", "media-upload-rejected", msg);
            send_json(&mut stream, "415 Unsupported Media Type", origin, &json!({ "error": msg }));
            return;
        }
        let _ = fs::create_dir_all(&paths.user_media_dir);
        let fname = format!("{}-{name}", now_unix_secs());
        let dest = paths.user_media_dir.join(&fname);
        if fs::write(&dest, &bytes).is_err() {
            send_json(&mut stream, "500 Internal Server Error", origin, &json!({ "error": "Write failed" }));
            return;
        }
        log_structured(paths, "info", "media-uploaded", &fname);
        send_json(
            &mut stream,
            "200 OK",
            origin,
            &json!({ "ok": true, "url": format!("user-media/{fname}"), "name": fname }),
        );
        return;
    }

    send_json(&mut stream, "404 Not Found", origin, &json!({ "error": "Route not found" }));
}

pub fn spawn_media_server(paths: AppPaths, port: u16, token: String) -> Result<u16> {
    let listener = TcpListener::bind(("127.0.0.1", port))?;
    let bound = listener.local_addr()?.port();
    let tok = Arc::new(token);
    thread::spawn(move || {
        for incoming in listener.incoming() {
            match incoming {
                Ok(stream) => {
                    let p = paths.clone();
                    let t = Arc::clone(&tok);
                    thread::spawn(move || handle_client(stream, &p, &t));
                }
                Err(e) => log_structured(&paths, "error", "media-accept-error", &e.to_string()),
            }
        }
    });
    Ok(bound)
}
