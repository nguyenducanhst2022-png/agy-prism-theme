use crate::paths::{read_port_info, resolve_port_file};
use crate::ws::{WsClient, WsEvent};
use crate::Result;
use serde::Deserialize;
use serde_json::{json, Value};
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::time::{Duration, Instant};

#[derive(Debug, Clone, Deserialize)]
pub struct CdpTarget {
    pub id: String,
    #[serde(rename = "type", default)]
    pub target_type: String,
    #[serde(default)]
    pub title: String,
    #[serde(default)]
    pub url: String,
    #[serde(rename = "webSocketDebuggerUrl", default)]
    pub web_socket_debugger_url: String,
}

#[derive(Debug, Clone)]
pub struct DoctorReport {
    pub port_file_found: bool,
    pub port: Option<u16>,
    pub cdp_reachable: bool,
    pub target_count: usize,
    pub themed_count: usize,
    pub checks: Vec<(String, String, String)>,
}

pub const INSPECT_EXPR: &str = r#"(() => {
  const styleEl = document.getElementById('agy-prism-active-style');
  const shellEl = document.querySelector('.agy-shell');
  const composerEl = document.querySelector('.surface-composer, div.relative.flex.flex-col.rounded-lg.border');
  const sidebarEl = document.querySelector('aside, nav[aria-label], [data-testid="sidebar"]');
  const triggerEl = document.getElementById('agy-prism-sidebar-btn');
  const companionEl = document.getElementById('agy-prism-companion');
  const styleText = styleEl ? styleEl.textContent : '';
  const hasCount = (styleText.match(/:has\(/g) || []).length;
  const liveBlur = /backdrop-filter\s*:\s*(?!none\b)[^;]*blur\(/i.test(styleText);
  return {
    url: location.href,
    themeActive: Boolean(styleEl),
    styleBytes: styleText.length,
    hasSelectorCount: hasCount,
    liveBlurRule: liveBlur,
    shellFound: Boolean(shellEl),
    composerFound: Boolean(composerEl),
    sidebarFound: Boolean(sidebarEl),
    studioTriggerFound: Boolean(triggerEl),
    companionActive: Boolean(companionEl),
    hasBrowserHole: document.body.dataset.hasBrowserHole || null,
    detected: window.__AGY_PRISM__ ? window.__AGY_PRISM__.getDetected() : null
  };
})()"#;

pub const REMOVE_EXPR: &str =
    "window.__AGY_PRISM_REMOVE__ && window.__AGY_PRISM_REMOVE__();";

pub fn fetch_targets(port: u16, timeout: Duration) -> Result<Vec<CdpTarget>> {
    let addr: SocketAddr = ([127, 0, 0, 1], port).into();
    let mut stream = TcpStream::connect_timeout(&addr, timeout)?;
    stream.set_read_timeout(Some(timeout))?;
    stream.set_write_timeout(Some(timeout))?;
    let _ = stream.set_nodelay(true);

    let req = format!(
        "GET /json HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nAccept: application/json\r\nConnection: close\r\n\r\n"
    );
    stream.write_all(req.as_bytes())?;

    let mut raw = Vec::with_capacity(4096);
    let mut tmp = [0u8; 4096];
    let hdr_end = loop {
        let n = stream.read(&mut tmp)?;
        if n == 0 {
            return Err("CDP /json closed before headers".into());
        }
        raw.extend_from_slice(&tmp[..n]);
        if let Some(pos) = raw.windows(4).position(|w| w == b"\r\n\r\n") {
            break pos;
        }
        if raw.len() > 64 * 1024 {
            return Err("CDP /json headers too large".into());
        }
    };
    let body = &raw[hdr_end + 4..];
    let mut full_body = body.to_vec();
    let _ = stream.read_to_end(&mut full_body);

    let headers = String::from_utf8_lossy(&raw[..hdr_end]);
    let is_chunked = headers.lines().any(|l| {
        let low = l.to_ascii_lowercase();
        low.starts_with("transfer-encoding:") && low.contains("chunked")
    });
    let payload = if is_chunked {
        decode_chunked(&full_body)?
    } else {
        full_body
    };
    Ok(serde_json::from_slice(&payload)?)
}

pub fn decode_chunked(mut data: &[u8]) -> Result<Vec<u8>> {
    let mut out = Vec::new();
    loop {
        let crlf = data
            .windows(2)
            .position(|w| w == b"\r\n")
            .ok_or("Invalid chunked body")?;
        let size = usize::from_str_radix(
            std::str::from_utf8(&data[..crlf])?.split(';').next().unwrap_or("").trim(),
            16,
        )?;
        data = &data[crlf + 2..];
        if size == 0 {
            break;
        }
        if data.len() < size + 2 {
            return Err("Truncated chunk".into());
        }
        out.extend_from_slice(&data[..size]);
        data = &data[size + 2..];
    }
    Ok(out)
}

pub fn filter_antigravity_pages(targets: Vec<CdpTarget>) -> Vec<CdpTarget> {
    targets
        .into_iter()
        .filter(|t| {
            if t.target_type != "page" || t.web_socket_debugger_url.is_empty() {
                return false;
            }
            if t.url.starts_with("devtools://")
                || t.url.starts_with("chrome-extension://")
                || t.url.starts_with("data:")
            {
                return false;
            }
            t.url.starts_with("https://127.0.0.1:")
                || t.url.contains("workbench")
                || t.url.contains("launchpad")
                || (t.url.starts_with("http://127.0.0.1:")
                    && (t.title == "Antigravity"
                        || t.title.ends_with(" - Antigravity")
                        || (t.url.contains("/c/") && t.url.contains("project="))))
        })
        .collect()
}

pub fn evaluate_once(
    ws_url: &str,
    expression: &str,
    timeout: Duration,
) -> Result<Value> {
    let mut ws = WsClient::connect(ws_url, Duration::from_millis(250))?;
    let payload = json!({
        "id": 1,
        "method": "Runtime.evaluate",
        "params": {
            "expression": expression,
            "returnByValue": true,
            "awaitPromise": true
        }
    });
    ws.send_text(&payload.to_string())?;
    let deadline = Instant::now() + timeout;
    while Instant::now() < deadline {
        match ws.read_event()? {
            WsEvent::Text(txt) => {
                if let Ok(msg) = serde_json::from_str::<Value>(&txt) {
                    if msg.get("id").and_then(Value::as_u64) == Some(1) {
                        ws.close();
                        if let Some(err) = msg.get("error") {
                            return Err(err.to_string().into());
                        }
                        if let Some(ex) = msg.pointer("/result/exceptionDetails") {
                            return Err(ex.to_string().into());
                        }
                        return Ok(msg.pointer("/result/result/value").cloned().unwrap_or(Value::Null));
                    }
                }
            }
            WsEvent::Ping(d) => { let _ = ws.send_pong(&d); }
            WsEvent::Close => break,
            _ => continue,
        }
    }
    ws.close();
    Err("CDP evaluate timeout".into())
}

pub fn cleanup_open_pages() -> Result<usize> {
    let Some(info) = read_port_info() else {
        return Ok(0);
    };
    let pages = filter_antigravity_pages(fetch_targets(info.port, Duration::from_secs(2))?);
    let mut count = 0;
    for p in pages {
        if evaluate_once(&p.web_socket_debugger_url, REMOVE_EXPR, Duration::from_secs(2)).is_ok() {
            count += 1;
        }
    }
    Ok(count)
}

pub fn doctor_live(payload_exists: bool, daemon_alive: bool, media_port: u16) -> DoctorReport {
    let mut checks = Vec::new();
    checks.push((
        "Payload built".into(),
        if payload_exists { "PASS" } else { "WARN" }.into(),
        if payload_exists {
            "dist/theme-payload.js ready".into()
        } else {
            "Run: agy-prism build".into()
        },
    ));
    checks.push((
        "Daemon running".into(),
        if daemon_alive { "PASS" } else { "WARN" }.into(),
        if daemon_alive {
            "Background daemon PID active".into()
        } else {
            "Run: agy-prism start".into()
        },
    ));

    let media_ok = TcpStream::connect_timeout(
        &([127, 0, 0, 1], media_port).into(),
        Duration::from_millis(400),
    )
    .is_ok();
    checks.push((
        "Media server".into(),
        if media_ok { "PASS" } else { "WARN" }.into(),
        format!("http://127.0.0.1:{media_port} ({})", if media_ok { "listening" } else { "offline" }),
    ));

    let port_file = resolve_port_file();
    let Some(info) = read_port_info() else {
        checks.push((
            "DevToolsActivePort".into(),
            "FAIL".into(),
            format!("Not found at {}. Launch Antigravity with --remote-debugging-port=0", port_file.display()),
        ));
        return DoctorReport {
            port_file_found: false,
            port: None,
            cdp_reachable: false,
            target_count: 0,
            themed_count: 0,
            checks,
        };
    };

    checks.push((
        "DevToolsActivePort".into(),
        "PASS".into(),
        format!("Port {} ({})", info.port, info.port_file.display()),
    ));

    let targets = match fetch_targets(info.port, Duration::from_secs(2)) {
        Ok(t) => t,
        Err(e) => {
            checks.push(("CDP /json".into(), "FAIL".into(), e.to_string()));
            return DoctorReport {
                port_file_found: true,
                port: Some(info.port),
                cdp_reachable: false,
                target_count: 0,
                themed_count: 0,
                checks,
            };
        }
    };
    let pages = filter_antigravity_pages(targets);
    checks.push((
        "Antigravity pages".into(),
        if pages.is_empty() { "WARN" } else { "PASS" }.into(),
        format!("{} matching UI page(s)", pages.len()),
    ));

    let mut themed = 0usize;
    for (idx, p) in pages.iter().enumerate() {
        match evaluate_once(&p.web_socket_debugger_url, INSPECT_EXPR, Duration::from_secs(3)) {
            Ok(v) => {
                let active = v.get("themeActive").and_then(Value::as_bool).unwrap_or(false);
                if active { themed += 1; }
                let shell = v.get("shellFound").and_then(Value::as_bool).unwrap_or(false);
                let comp = v.get("composerFound").and_then(Value::as_bool).unwrap_or(false);
                let sidebar = v.get("sidebarFound").and_then(Value::as_bool).unwrap_or(false);
                let trigger = v.get("studioTriggerFound").and_then(Value::as_bool).unwrap_or(false);
                let has_n = v.get("hasSelectorCount").and_then(Value::as_u64).unwrap_or(0);
                let blur = v.get("liveBlurRule").and_then(Value::as_bool).unwrap_or(false);
                let status = if active && has_n == 0 && !blur { "PASS" } else if !shell && !comp { "FAIL" } else { "WARN" };
                checks.push((
                    format!("Page #{idx} ({})", p.title),
                    status.into(),
                    format!("active={active} shell={shell} composer={comp} sidebar={sidebar} trigger={trigger} :has={has_n} liveBlur={blur}"),
                ));
            }
            Err(e) => {
                checks.push((format!("Page #{idx} ({})", p.title), "FAIL".into(), e.to_string()));
            }
        }
    }

    DoctorReport {
        port_file_found: true,
        port: Some(info.port),
        cdp_reachable: true,
        target_count: pages.len(),
        themed_count: themed,
        checks,
    }
}
