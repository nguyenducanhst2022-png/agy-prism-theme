use crate::paths::{resolve_daemon_exe, AppPaths};
use crate::Result;
use std::fs;
use std::path::PathBuf;
use std::process::Command;

#[cfg(target_os = "macos")]
fn xml_escape(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
}

pub fn install(paths: &AppPaths) -> Result<String> {
    let exe = resolve_daemon_exe();
    #[cfg(target_os = "macos")]
    {
        let home = std::env::var_os("HOME").map(PathBuf::from).ok_or("HOME missing")?;
        let agents = home.join("Library").join("LaunchAgents");
        fs::create_dir_all(&agents)?;
        let plist = agents.join("com.agy.prism-theme.plist");
        let exe_s = xml_escape(&exe.to_string_lossy());
        let root_s = xml_escape(&paths.root.to_string_lossy());
        let body = format!(
            r#"<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>com.agy.prism-theme</string>
  <key>ProgramArguments</key><array>
    <string>{exe_s}</string><string>--root</string><string>{root_s}</string>
  </array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><false/>
</dict></plist>
"#
        );
        fs::write(&plist, body)?;
        let _ = Command::new("launchctl").args(["load", "-w"]).arg(&plist).status();
        Ok(format!("Installed LaunchAgent at {}", plist.display()))
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        let home = std::env::var_os("HOME").map(PathBuf::from).ok_or("HOME missing")?;
        let unit_dir = home.join(".config").join("systemd").join("user");
        fs::create_dir_all(&unit_dir)?;
        let unit = unit_dir.join("agy-prism-theme.service");
        let exe_s = exe.to_string_lossy().replace('"', "\\\"");
        let root_s = paths.root.to_string_lossy().replace('"', "\\\"");
        let body = format!(
            "[Unit]\nDescription=AGY Prism Theme Daemon\nAfter=graphical-session.target\n\n[Service]\nExecStart=\"{exe_s}\" --root \"{root_s}\"\nRestart=on-failure\n\n[Install]\nWantedBy=default.target\n"
        );
        fs::write(&unit, body)?;
        let _ = Command::new("systemctl").args(["--user", "daemon-reload"]).status();
        let _ = Command::new("systemctl").args(["--user", "enable", "--now", "agy-prism-theme.service"]).status();
        Ok(format!("Installed systemd user service at {}", unit.display()))
    }
    #[cfg(windows)]
    {
        let appdata = std::env::var_os("APPDATA").map(PathBuf::from).ok_or("APPDATA missing")?;
        let startup = appdata
            .join("Microsoft")
            .join("Windows")
            .join("Start Menu")
            .join("Programs")
            .join("Startup");
        fs::create_dir_all(&startup)?;
        let cmd_file = startup.join("agy-prism-theme.cmd");
        let body = format!(
            "@echo off\r\nstart \"\" /b \"{}\" --root \"{}\"\r\n",
            exe.display(),
            paths.root.display()
        );
        fs::write(&cmd_file, body)?;
        Ok(format!("Installed Windows Startup launcher at {}", cmd_file.display()))
    }
}

pub fn uninstall() -> Result<String> {
    #[cfg(target_os = "macos")]
    {
        let home = std::env::var_os("HOME").map(PathBuf::from).ok_or("HOME missing")?;
        let plist = home.join("Library").join("LaunchAgents").join("com.agy.prism-theme.plist");
        let _ = Command::new("launchctl").args(["unload", "-w"]).arg(&plist).status();
        if plist.is_file() { let _ = fs::remove_file(&plist); }
        Ok("Removed macOS LaunchAgent".into())
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        let home = std::env::var_os("HOME").map(PathBuf::from).ok_or("HOME missing")?;
        let unit = home.join(".config").join("systemd").join("user").join("agy-prism-theme.service");
        let _ = Command::new("systemctl").args(["--user", "disable", "--now", "agy-prism-theme.service"]).status();
        if unit.is_file() { let _ = fs::remove_file(&unit); }
        Ok("Removed systemd user service".into())
    }
    #[cfg(windows)]
    {
        let appdata = std::env::var_os("APPDATA").map(PathBuf::from).ok_or("APPDATA missing")?;
        let cmd_file = appdata
            .join("Microsoft")
            .join("Windows")
            .join("Start Menu")
            .join("Programs")
            .join("Startup")
            .join("agy-prism-theme.cmd");
        if cmd_file.is_file() { let _ = fs::remove_file(&cmd_file); }
        Ok("Removed Windows Startup launcher".into())
    }
}
