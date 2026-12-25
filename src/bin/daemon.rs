#![cfg_attr(windows, windows_subsystem = "windows")]

use agy_prism::daemon::run_daemon;
use agy_prism::paths::AppPaths;
use std::env;
use std::path::PathBuf;

fn main() {
    let args: Vec<String> = env::args().skip(1).collect();
    let root = args
        .windows(2)
        .find(|w| w[0] == "--root")
        .map(|w| PathBuf::from(&w[1]));
    let paths = AppPaths::discover(root.as_deref());
    let _ = run_daemon(&paths);
}
