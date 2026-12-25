use crate::builder::build_payload;
use crate::cdp::{fetch_targets, filter_antigravity_pages};
use crate::config::{log_structured, read_config, write_config_atomic};
use crate::media::{generate_session_token, spawn_media_server};
use crate::paths::{media_port, read_port_info, AppPaths};
use crate::sys::{is_process_alive, read_pid, write_pid};
use crate::ws::{WsClient, WsEvent};
use crate::Result;
use serde_json::{json, Value};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use std::thread;
use std::time::{Duration, SystemTime};

struct PidGuard {
    path: PathBuf,
    pid: u32,
}

impl Drop for PidGuard {
    fn drop(&mut self) {
        if read_pid(&self.path) == Some(self.pid) {
            let _ = fs::remove_file(&self.path);
        }
    }
}

fn file_stamp(path: &std::path::Path) -> Option<(SystemTime, u64)> {
    let meta = fs::metadata(path).ok()?;
    Some((meta.modified().ok()?, meta.len()))
}

fn build_injection_script(payload: &str, media_base: &str, media_token: &str, config: &Value) -> String {
    let base_json = serde_json::to_string(media_base).unwrap_or_else(|_| "\"\"".into());
    let tok_json = serde_json::to_string(media_token).unwrap_or_else(|_| "\"\"".into());
    let cfg_json = serde_json::to_string(config).unwrap_or_else(|_| "{}".into());
    format!(
        "window.__AGY_PRISM_MEDIA_BASE__ = {base_json};\nwindow.__AGY_PRISM_MEDIA_TOKEN__ = {tok_json};\nwindow.__AGY_PRISM_INIT_CONFIG__ = {cfg_json};\n{payload}\n"
    )
}

fn attach_and_inject(ws_url: &str, script: &str, paths: &AppPaths) -> Result<()> {
    let mut ws = WsClient::connect(ws_url, Duration::from_millis(200))?;
    let cmds = [
        json!({ "id": 1, "method": "Page.setBypassCSP", "params": { "enabled": true } }),
        json!({ "id": 2, "method": "Runtime.addBinding", "params": { "name": "agyPrismSaveConfig" } }),
        json!({ "id": 3, "method": "Page.addScriptToEvaluateOnNewDocument", "params": { "source": script } }),
        json!({ "id": 4, "method": "Runtime.evaluate", "params": { "expression": script } }),
    ];
    for c in cmds {
        ws.send_text(&c.to_string())?;
    }
    let mut ticks = 0;
    while ticks < 3 {
        match ws.read_event()? {
            WsEvent::Text(txt) => {
                if let Ok(msg) = serde_json::from_str::<Value>(&txt) {
                    if msg.get("method").and_then(Value::as_str) == Some("Runtime.bindingCalled")
                        && msg.pointer("/params/name").and_then(Value::as_str) == Some("agyPrismSaveConfig")
                    {
                        if let Some(raw) = msg.pointer("/params/payload").and_then(Value::as_str) {
                            if let Ok(val) = serde_json::from_str::<Value>(raw) {
                                let _ = write_config_atomic(&paths.config_json, &val);
                            }
                        }
                    }
                }
            }
            WsEvent::Ping(d) => { let _ = ws.send_pong(&d); }
            WsEvent::Close => break,
            WsEvent::Timeout => ticks += 1,
            _ => {}
        }
    }
    ws.close();
    Ok(())
}

pub fn run_daemon(paths: &AppPaths) -> Result<()> {
    let my_pid = std::process::id();
    if let Some(existing) = read_pid(&paths.pid_file) {
        if existing != my_pid && is_process_alive(existing) {
            log_structured(paths, "warn", "daemon-already-running", &format!("pid={existing}"));
            return Err(format!("Daemon already running (pid={existing})").into());
        }
    }
    log_structured(paths, "info", "daemon-state", "STARTING");
    let _ = fs::create_dir_all(&paths.user_media_dir);
    if !paths.payload_js.is_file() {
        if let Err(e) = build_payload(paths) {
            log_structured(paths, "error", "daemon-state", &format!("FAILED: {e}"));
            return Err(e);
        }
    }
    write_pid(&paths.pid_file, my_pid)?;
    let _pid_guard = PidGuard {
        path: paths.pid_file.clone(),
        pid: my_pid,
    };
    let token = generate_session_token();
    let bound_port = match spawn_media_server(paths.clone(), media_port(), token.clone()) {
        Ok(p) => p,
        Err(e) => {
            log_structured(paths, "error", "daemon-state", &format!("FAILED: {e}"));
            return Err(e);
        }
    };
    let media_base = format!("http://127.0.0.1:{bound_port}");
    log_structured(
        paths,
        "info",
        "daemon-state",
        &format!("RUNNING pid={my_pid}, media={media_base}"),
    );

    let mut last_stamp = file_stamp(&paths.payload_js);
    let mut injected: HashMap<String, (SystemTime, u64)> = HashMap::new();
    let mut backoff_secs = 2u64;

    loop {
        let cur_stamp = file_stamp(&paths.payload_js);
        if cur_stamp != last_stamp {
            last_stamp = cur_stamp;
            injected.clear();
            log_structured(paths, "info", "hot-reload", "payload changed");
        }

        let mut cycle_ok = false;
        if let (Some(info), Ok(payload)) = (read_port_info(), fs::read_to_string(&paths.payload_js)) {
            if let Ok(targets) = fetch_targets(info.port, Duration::from_secs(2)) {
                cycle_ok = true;
                let pages = filter_antigravity_pages(targets);
                let stamp = cur_stamp.unwrap_or((SystemTime::UNIX_EPOCH, 0));
                let cfg = read_config(&paths.config_json);
                let script = build_injection_script(&payload, &media_base, &token, &cfg);
                for p in pages {
                    if injected.get(&p.id) == Some(&stamp) {
                        continue;
                    }
                    match attach_and_inject(&p.web_socket_debugger_url, &script, paths) {
                        Ok(()) => {
                            injected.insert(p.id, stamp);
                            log_structured(paths, "info", "injected", &p.title);
                        }
                        Err(e) => {
                            cycle_ok = false;
                            log_structured(paths, "warn", "inject-failed", &format!("{}: {e}", p.title));
                        }
                    }
                }
            }
        }

        backoff_secs = if cycle_ok { 2 } else { (backoff_secs * 2).min(16) };
        thread::sleep(Duration::from_secs(backoff_secs));
    }
}
