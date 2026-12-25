pub mod builder;
pub mod cdp;
pub mod config;
pub mod daemon;
pub mod installer;
pub mod media;
pub mod paths;
pub mod sys;
pub mod ws;

pub type Result<T> = std::result::Result<T, Box<dyn std::error::Error + Send + Sync>>;

pub fn now_unix_secs() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}
