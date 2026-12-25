use std::env;
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Debug, Clone)]
pub struct AppPaths {
    pub root: PathBuf,
    pub themes_dir: PathBuf,
    pub assets_dir: PathBuf,
    pub user_media_dir: PathBuf,
    pub themes_json: PathBuf,
    pub engine_dir: PathBuf,
    pub dist_dir: PathBuf,
    pub payload_js: PathBuf,
    pub config_json: PathBuf,
    pub pid_file: PathBuf,
    pub log_file: PathBuf,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PortInfo {
    pub port: u16,
    pub token: String,
    pub port_file: PathBuf,
}

fn looks_like_root(dir: &Path) -> bool {
    dir.join("themes").join("themes.json").is_file()
        || dir.join("engine").join("core.js").is_file()
        || dir.join("dist").join("theme-payload.js").is_file()
}

fn normalize_path(p: PathBuf) -> PathBuf {
    #[cfg(windows)]
    {
        let s = p.to_string_lossy();
        if let Some(stripped) = s.strip_prefix(r"\\?\") {
            if !stripped.starts_with("UNC\\") {
                return PathBuf::from(stripped);
            }
        }
    }
    p
}

impl AppPaths {
    pub fn discover(explicit_root: Option<&Path>) -> Self {
        let root = resolve_root_dir(explicit_root);
        let themes_dir = root.join("themes");
        let assets_dir = themes_dir.join("assets");
        let user_media_dir = themes_dir.join("user-media");
        let dist_dir = root.join("dist");
        let config_json = env::var_os("AGY_PRISM_CONFIG")
            .filter(|v| !v.is_empty())
            .map(PathBuf::from)
            .unwrap_or_else(|| root.join("prism-config.json"));
        Self {
            themes_json: themes_dir.join("themes.json"),
            themes_dir,
            assets_dir,
            user_media_dir,
            engine_dir: root.join("engine"),
            payload_js: dist_dir.join("theme-payload.js"),
            dist_dir,
            config_json,
            pid_file: root.join("daemon.pid"),
            log_file: root.join("daemon.log"),
            root,
        }
    }
}

pub fn resolve_root_dir(explicit_root: Option<&Path>) -> PathBuf {
    if let Some(p) = explicit_root {
        return normalize_path(fs::canonicalize(p).unwrap_or_else(|_| p.to_path_buf()));
    }
    if let Some(env_root) = env::var_os("AGY_PRISM_ROOT").filter(|v| !v.is_empty()) {
        let p = PathBuf::from(env_root);
        return normalize_path(fs::canonicalize(&p).unwrap_or(p));
    }
    if let Ok(cwd) = env::current_dir() {
        for ancestor in cwd.ancestors().take(4) {
            if looks_like_root(ancestor) {
                return normalize_path(ancestor.to_path_buf());
            }
        }
    }
    if let Ok(exe) = env::current_exe() {
        if let Some(dir) = exe.parent() {
            for ancestor in dir.ancestors().take(5) {
                if looks_like_root(ancestor) {
                    return normalize_path(ancestor.to_path_buf());
                }
            }
            return normalize_path(dir.to_path_buf());
        }
    }
    normalize_path(env::current_dir().unwrap_or_else(|_| PathBuf::from(".")))
}

pub fn resolve_daemon_exe() -> PathBuf {
    let name = if cfg!(windows) {
        "agy-prism-daemon.exe"
    } else {
        "agy-prism-daemon"
    };
    if let Ok(exe) = env::current_exe() {
        if let Some(dir) = exe.parent() {
            let sibling = dir.join(name);
            if sibling.is_file() {
                return sibling;
            }
        }
        return exe;
    }
    PathBuf::from(name)
}

pub fn port_file_candidates() -> Vec<PathBuf> {
    #[cfg(windows)]
    {
        let base = env::var_os("APPDATA")
            .map(PathBuf::from)
            .or_else(|| {
                env::var_os("USERPROFILE")
                    .map(|h| PathBuf::from(h).join("AppData").join("Roaming"))
            })
            .unwrap_or_else(|| PathBuf::from("."));
        vec![
            base.join("antigravity").join("DevToolsActivePort"),
            base.join("Antigravity").join("DevToolsActivePort"),
        ]
    }
    #[cfg(target_os = "macos")]
    {
        let home = env::var_os("HOME")
            .map(PathBuf::from)
            .unwrap_or_else(|| PathBuf::from("."));
        let sup = home.join("Library").join("Application Support");
        vec![
            sup.join("antigravity").join("DevToolsActivePort"),
            sup.join("Antigravity").join("DevToolsActivePort"),
        ]
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        let xdg = env::var_os("XDG_CONFIG_HOME")
            .filter(|v| !v.is_empty())
            .map(PathBuf::from)
            .unwrap_or_else(|| {
                env::var_os("HOME")
                    .map(|h| PathBuf::from(h).join(".config"))
                    .unwrap_or_else(|| PathBuf::from(".config"))
            });
        vec![
            xdg.join("antigravity").join("DevToolsActivePort"),
            xdg.join("Antigravity").join("DevToolsActivePort"),
        ]
    }
}

pub fn resolve_port_file() -> PathBuf {
    if let Some(custom) = env::var_os("AGY_PRISM_PORT_FILE").filter(|v| !v.is_empty()) {
        return PathBuf::from(custom);
    }
    let candidates = port_file_candidates();
    candidates
        .iter()
        .find(|p| p.is_file())
        .cloned()
        .unwrap_or_else(|| candidates.into_iter().next().unwrap_or_else(|| PathBuf::from("DevToolsActivePort")))
}

pub fn read_port_info() -> Option<PortInfo> {
    let port_file = resolve_port_file();
    let content = fs::read_to_string(&port_file).ok()?;
    let mut lines = content.lines().map(str::trim).filter(|l| !l.is_empty());
    let port: u16 = lines.next()?.parse().ok()?;
    if port == 0 {
        return None;
    }
    let token = lines.next().unwrap_or("").to_string();
    Some(PortInfo {
        port,
        token,
        port_file,
    })
}

pub fn media_port() -> u16 {
    env::var("AGY_PRISM_MEDIA_PORT")
        .ok()
        .and_then(|v| v.parse::<u16>().ok())
        .filter(|p| *p > 0)
        .unwrap_or(47921)
}
