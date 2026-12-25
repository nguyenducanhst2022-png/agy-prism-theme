use agy_prism::builder::{build_payload, list_themes};
use agy_prism::cdp::{cleanup_open_pages, doctor_live};
use agy_prism::config::{read_config, restore_config_backup};
use agy_prism::daemon::run_daemon;
use agy_prism::installer::{install, uninstall};
use agy_prism::paths::{media_port, resolve_daemon_exe, AppPaths};
use agy_prism::sys::{is_process_alive, read_pid, spawn_detached, stop_process};
use serde_json::json;
use std::env;
use std::fs;
use std::path::PathBuf;
use std::process::ExitCode;

fn parse_root(args: &[String]) -> Option<PathBuf> {
    args.windows(2)
        .find(|w| w[0] == "--root")
        .map(|w| PathBuf::from(&w[1]))
}

fn has_flag(args: &[String], flag: &str) -> bool {
    args.iter().any(|a| a == flag)
}

fn print_help() {
    println!(
        "agy-prism 3.0 — Cross-platform adaptive visual ecosystem for Antigravity\n\n\
        Commands:\n  \
          build           Bundle themes + engine into dist/theme-payload.js\n  \
          themes          List ready-to-use dark, light & adaptive presets\n  \
          start           Launch silent background daemon\n  \
          stop            Stop background daemon\n  \
          status          Show daemon, config & build status\n  \
          doctor [--json] Diagnose CDP, selectors, media server & payload health\n  \
          verify-install  Verify required engine/theme/script files exist\n  \
          export-diag     Print sanitized diagnostic snapshot JSON\n  \
          restore         Restore prism-config.json from automatic .bak backup\n  \
          daemon          Run daemon in foreground\n  \
          install         Build + register auto-start + start daemon\n  \
          uninstall       Stop daemon, remove auto-start & restore Antigravity UI\n"
    );
}

fn verify_install_files(paths: &AppPaths) -> Vec<(&'static str, bool)> {
    vec![
        ("themes/themes.json", paths.themes_json.is_file()),
        ("engine/color-math.js", paths.engine_dir.join("color-math.js").is_file()),
        ("engine/profiles.js", paths.engine_dir.join("profiles.js").is_file()),
        ("engine/intelligence.js", paths.engine_dir.join("intelligence.js").is_file()),
        ("engine/companions.js", paths.engine_dir.join("companions.js").is_file()),
        ("engine/studio.js", paths.engine_dir.join("studio.js").is_file()),
        ("engine/core.js", paths.engine_dir.join("core.js").is_file()),
        ("dist/theme-payload.js", paths.payload_js.is_file()),
        ("plugin/plugin.json", paths.root.join("plugin").join("plugin.json").is_file()),
    ]
}

fn main() -> ExitCode {
    let args: Vec<String> = env::args().skip(1).collect();
    let root = parse_root(&args);
    let paths = AppPaths::discover(root.as_deref());
    let cmd = args.first().map(String::as_str).unwrap_or("help");

    let res: agy_prism::Result<()> = (|| match cmd {
        "build" => {
            let st = build_payload(&paths)?;
            println!(
                "PASS build: {} bytes, {} themes, {} ms (:has={}, liveBlur={})",
                st.bytes, st.theme_count, st.elapsed_ms, st.has_selectors, st.live_blur_rules
            );
            Ok(())
        }
        "themes" => {
            for (name, mode, concept) in list_themes(&paths)? {
                println!("- {name} [{mode}] — {concept}");
            }
            Ok(())
        }
        "daemon" => run_daemon(&paths),
        "start" => {
            if let Some(pid) = read_pid(&paths.pid_file).filter(|p| is_process_alive(*p)) {
                println!("Daemon already running (pid={pid})");
                return Ok(());
            }
            if !paths.payload_js.is_file() {
                build_payload(&paths)?;
            }
            let pid = spawn_detached(&resolve_daemon_exe(), &paths.root)?;
            println!("Started agy-prism daemon (pid={pid})");
            Ok(())
        }
        "stop" => {
            if let Some(pid) = read_pid(&paths.pid_file) {
                let stopped = stop_process(pid);
                let _ = fs::remove_file(&paths.pid_file);
                println!("Stopped daemon pid={pid} (ok={stopped})");
            } else {
                println!("Daemon not running");
            }
            Ok(())
        }
        "status" => {
            let pid = read_pid(&paths.pid_file);
            let alive = pid.map(is_process_alive).unwrap_or(false);
            let cfg = read_config(&paths.config_json);
            println!("root: {}", paths.root.display());
            println!("payload: {} ({})", paths.payload_js.display(), paths.payload_js.is_file());
            println!("daemon: {} (pid={:?})", if alive { "running" } else { "stopped" }, pid);
            println!("media port: {}", media_port());
            println!("theme: {} (schema v{})", cfg["theme"], cfg["schemaVersion"]);
            Ok(())
        }
        "verify-install" => {
            let items = verify_install_files(&paths);
            let mut missing = 0usize;
            for (label, ok) in items {
                if !ok { missing += 1; }
                println!("[{}] {label}", if ok { "PASS" } else { "MISS" });
            }
            if missing > 0 {
                return Err(format!("{missing} required file(s) missing").into());
            }
            Ok(())
        }
        "restore" => {
            if restore_config_backup(&paths.config_json)? {
                println!("Restored config from {}", paths.config_json.with_extension("json.bak").display());
            } else {
                println!("No backup file found.");
            }
            Ok(())
        }
        "doctor" => {
            let alive = read_pid(&paths.pid_file).map(is_process_alive).unwrap_or(false);
            let report = doctor_live(paths.payload_js.is_file(), alive, media_port());
            if has_flag(&args, "--json") {
                let checks_json: Vec<_> = report
                    .checks
                    .iter()
                    .map(|(n, s, d)| json!({ "name": n, "status": s, "detail": d }))
                    .collect();
                println!(
                    "{}",
                    serde_json::to_string_pretty(&json!({
                        "portFileFound": report.port_file_found,
                        "port": report.port,
                        "cdpReachable": report.cdp_reachable,
                        "targetCount": report.target_count,
                        "themedCount": report.themed_count,
                        "checks": checks_json
                    }))?
                );
            } else {
                for (name, status, detail) in &report.checks {
                    println!("[{status:4}] {name}: {detail}");
                }
                if report.cdp_reachable {
                    println!(
                        "Summary: {}/{} UI page(s) themed on CDP port {:?}",
                        report.themed_count, report.target_count, report.port
                    );
                }
            }
            Ok(())
        }
        "export-diag" => {
            let alive = read_pid(&paths.pid_file).map(is_process_alive).unwrap_or(false);
            let report = doctor_live(paths.payload_js.is_file(), alive, media_port());
            let checks_json: Vec<_> = report
                .checks
                .iter()
                .map(|(n, s, d)| json!({ "name": n, "status": s, "detail": d }))
                .collect();
            let log_tail = fs::read_to_string(&paths.log_file)
                .map(|s| s.lines().rev().take(20).collect::<Vec<_>>().into_iter().rev().collect::<Vec<_>>().join("\n"))
                .unwrap_or_default();
            let out = json!({
                "version": env!("CARGO_PKG_VERSION"),
                "os": env::consts::OS,
                "arch": env::consts::ARCH,
                "daemonAlive": alive,
                "mediaPort": media_port(),
                "install": verify_install_files(&paths).into_iter().map(|(k, v)| (k, v)).collect::<std::collections::HashMap<_, _>>(),
                "doctor": checks_json,
                "config": read_config(&paths.config_json),
                "recentLogs": log_tail
            });
            println!("{}", serde_json::to_string_pretty(&out)?);
            Ok(())
        }
        "install" => {
            let st = build_payload(&paths)?;
            println!("Built payload ({} bytes, {} themes)", st.bytes, st.theme_count);
            let msg = install(&paths)?;
            println!("{msg}");
            if read_pid(&paths.pid_file).map(is_process_alive).unwrap_or(false) {
                println!("Daemon already running.");
            } else {
                let pid = spawn_detached(&resolve_daemon_exe(), &paths.root)?;
                println!("Started daemon (pid={pid})");
            }
            Ok(())
        }
        "uninstall" => {
            if let Some(pid) = read_pid(&paths.pid_file) {
                let _ = stop_process(pid);
                let _ = fs::remove_file(&paths.pid_file);
            }
            let msg = uninstall()?;
            let cleared = cleanup_open_pages().unwrap_or(0);
            println!("{msg}; cleaned {cleared} open page(s)");
            Ok(())
        }
        _ => {
            print_help();
            Ok(())
        }
    })();

    match res {
        Ok(()) => ExitCode::SUCCESS,
        Err(e) => {
            eprintln!("ERROR: {e}");
            ExitCode::FAILURE
        }
    }
}
