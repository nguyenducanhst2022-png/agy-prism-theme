use crate::Result;
use base64::{engine::general_purpose::STANDARD, Engine as _};
use std::io::{ErrorKind, Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

pub enum WsEvent {
    Text(String),
    Binary(Vec<u8>),
    Ping(Vec<u8>),
    Pong(Vec<u8>),
    Close,
    Timeout,
}

pub struct WsClient {
    stream: TcpStream,
    buf: Vec<u8>,
}

fn sha1(data: &[u8]) -> [u8; 20] {
    let mut h0: u32 = 0x67452301;
    let mut h1: u32 = 0xEFCDAB89;
    let mut h2: u32 = 0x98BADCFE;
    let mut h3: u32 = 0x10325476;
    let mut h4: u32 = 0xC3D2E1F0;

    let bit_len = (data.len() as u64) * 8;
    let mut msg = data.to_vec();
    msg.push(0x80);
    while (msg.len() % 64) != 56 {
        msg.push(0);
    }
    msg.extend_from_slice(&bit_len.to_be_bytes());

    for chunk in msg.chunks_exact(64) {
        let mut w = [0u32; 80];
        for i in 0..16 {
            w[i] = u32::from_be_bytes([
                chunk[i * 4],
                chunk[i * 4 + 1],
                chunk[i * 4 + 2],
                chunk[i * 4 + 3],
            ]);
        }
        for i in 16..80 {
            w[i] = (w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16]).rotate_left(1);
        }
        let (mut a, mut b, mut c, mut d, mut e) = (h0, h1, h2, h3, h4);
        for (i, &wi) in w.iter().enumerate() {
            let (f, k) = match i {
                0..=19 => ((b & c) | ((!b) & d), 0x5A827999u32),
                20..=39 => (b ^ c ^ d, 0x6ED9EBA1u32),
                40..=59 => ((b & c) | (b & d) | (c & d), 0x8F1BBCDCu32),
                _ => (b ^ c ^ d, 0xCA62C1D6u32),
            };
            let temp = a
                .rotate_left(5)
                .wrapping_add(f)
                .wrapping_add(e)
                .wrapping_add(k)
                .wrapping_add(wi);
            e = d;
            d = c;
            c = b.rotate_left(30);
            b = a;
            a = temp;
        }
        h0 = h0.wrapping_add(a);
        h1 = h1.wrapping_add(b);
        h2 = h2.wrapping_add(c);
        h3 = h3.wrapping_add(d);
        h4 = h4.wrapping_add(e);
    }

    let mut out = [0u8; 20];
    for (i, v) in [h0, h1, h2, h3, h4].iter().enumerate() {
        out[i * 4..i * 4 + 4].copy_from_slice(&v.to_be_bytes());
    }
    out
}

pub fn compute_accept_key(client_key: &str) -> String {
    let mut input = String::with_capacity(client_key.len() + 36);
    input.push_str(client_key.trim());
    input.push_str("258EAFA5-E914-47DA-95CA-C5AB0DC85B11");
    STANDARD.encode(sha1(input.as_bytes()))
}

fn parse_ws_url(url: &str) -> Result<(String, u16, String)> {
    let rest = url
        .strip_prefix("ws://")
        .ok_or_else(|| format!("Only local ws:// URLs supported: {url}"))?;
    let (host_port, path) = match rest.split_once('/') {
        Some((hp, p)) => (hp, format!("/{p}")),
        None => (rest, "/".to_string()),
    };
    let (host, port_str) = host_port
        .rsplit_once(':')
        .ok_or_else(|| format!("Missing port in WS URL: {url}"))?;
    let host_clean = host.trim_matches(|c| c == '[' || c == ']');
    if host_clean != "127.0.0.1" && host_clean != "localhost" && host_clean != "::1" {
        return Err(format!("Refusing non-loopback WebSocket host: {host}").into());
    }
    let port: u16 = port_str.parse()?;
    Ok((host.to_string(), port, path))
}

const MAX_WS_PAYLOAD_BYTES: u64 = 16 * 1024 * 1024;

fn random_bytes_16() -> [u8; 16] {
    let mut out = [0u8; 16];
    let n = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0x1337);
    let pid = std::process::id() as u128;
    let mixed = n ^ (pid << 64) ^ 0x9E37_79B9_7F4A_7C15u128;
    out.copy_from_slice(&mixed.to_le_bytes());
    out
}

fn random_mask() -> [u8; 4] {
    let b = random_bytes_16();
    [b[0], b[1], b[2], b[3]]
}

impl WsClient {
    pub fn connect(ws_url: &str, read_timeout: Duration) -> Result<Self> {
        let (host, port, path) = parse_ws_url(ws_url)?;
        let connect_host = if host == "localhost" { "127.0.0.1" } else { &host };
        let addr: SocketAddr = format!("{connect_host}:{port}").parse()?;
        let mut stream = TcpStream::connect_timeout(&addr, Duration::from_secs(3))?;
        stream.set_read_timeout(Some(read_timeout))?;
        stream.set_write_timeout(Some(Duration::from_secs(3)))?;
        let _ = stream.set_nodelay(true);

        let key = STANDARD.encode(random_bytes_16());
        let expected_accept = compute_accept_key(&key);
        let req = format!(
            "GET {path} HTTP/1.1\r\nHost: {host}:{port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n"
        );
        stream.write_all(req.as_bytes())?;

        let mut buf = Vec::with_capacity(1024);
        let mut tmp = [0u8; 1024];
        let hdr_end = loop {
            let n = stream.read(&mut tmp)?;
            if n == 0 {
                return Err("WebSocket handshake closed".into());
            }
            buf.extend_from_slice(&tmp[..n]);
            if let Some(pos) = buf.windows(4).position(|w| w == b"\r\n\r\n") {
                break pos;
            }
            if buf.len() > 16 * 1024 {
                return Err("WebSocket handshake header too large".into());
            }
        };
        let hdr = String::from_utf8_lossy(&buf[..hdr_end]);
        if !hdr.lines().next().unwrap_or("").contains("101") {
            return Err("WebSocket handshake rejected".into());
        }
        let accept = hdr.lines().find_map(|l| {
            let (k, v) = l.split_once(':')?;
            k.trim().eq_ignore_ascii_case("sec-websocket-accept").then(|| v.trim())
        });
        if accept != Some(expected_accept.as_str()) {
            return Err("WebSocket handshake Sec-WebSocket-Accept mismatch".into());
        }
        let leftover = buf[hdr_end + 4..].to_vec();
        Ok(Self { stream, buf: leftover })
    }

    fn send_frame(&mut self, opcode: u8, payload: &[u8]) -> Result<()> {
        let mask = random_mask();
        let mut header = Vec::with_capacity(14);
        header.push(0x80 | opcode);
        let len = payload.len();
        if len <= 125 {
            header.push(0x80 | len as u8);
        } else if len <= 65535 {
            header.push(0x80 | 126);
            header.extend_from_slice(&(len as u16).to_be_bytes());
        } else {
            header.push(0x80 | 127);
            header.extend_from_slice(&(len as u64).to_be_bytes());
        }
        header.extend_from_slice(&mask);
        self.stream.write_all(&header)?;

        let mut chunk = [0u8; 8192];
        let mut off = 0;
        while off < len {
            let take = (len - off).min(chunk.len());
            for i in 0..take {
                chunk[i] = payload[off + i] ^ mask[(off + i) & 3];
            }
            self.stream.write_all(&chunk[..take])?;
            off += take;
        }
        Ok(())
    }

    pub fn send_text(&mut self, text: &str) -> Result<()> {
        self.send_frame(0x1, text.as_bytes())
    }

    pub fn send_pong(&mut self, data: &[u8]) -> Result<()> {
        self.send_frame(0xA, data)
    }

    pub fn close(&mut self) {
        let _ = self.send_frame(0x8, &[]);
        let _ = self.stream.shutdown(std::net::Shutdown::Both);
    }

    fn ensure_bytes(&mut self, needed: usize) -> Result<bool> {
        let mut tmp = [0u8; 4096];
        while self.buf.len() < needed {
            match self.stream.read(&mut tmp) {
                Ok(0) => return Ok(false),
                Ok(n) => self.buf.extend_from_slice(&tmp[..n]),
                Err(e) if e.kind() == ErrorKind::WouldBlock || e.kind() == ErrorKind::TimedOut => {
                    return Ok(false);
                }
                Err(e) => return Err(e.into()),
            }
        }
        Ok(true)
    }

    pub fn read_event(&mut self) -> Result<WsEvent> {
        if !self.ensure_bytes(2)? {
            return Ok(WsEvent::Timeout);
        }
        let opcode = self.buf[0] & 0x0F;
        let masked = (self.buf[1] & 0x80) != 0;
        let len7 = (self.buf[1] & 0x7F) as u64;
        let mut idx = 2usize;

        let payload_len = if len7 == 126 {
            if !self.ensure_bytes(idx + 2)? {
                return Ok(WsEvent::Timeout);
            }
            let v = u16::from_be_bytes([self.buf[idx], self.buf[idx + 1]]) as u64;
            idx += 2;
            v
        } else if len7 == 127 {
            if !self.ensure_bytes(idx + 8)? {
                return Ok(WsEvent::Timeout);
            }
            let v = u64::from_be_bytes([
                self.buf[idx], self.buf[idx + 1], self.buf[idx + 2], self.buf[idx + 3],
                self.buf[idx + 4], self.buf[idx + 5], self.buf[idx + 6], self.buf[idx + 7],
            ]);
            idx += 8;
            v
        } else {
            len7
        };

        let mask = if masked {
            if !self.ensure_bytes(idx + 4)? {
                return Ok(WsEvent::Timeout);
            }
            let m = [self.buf[idx], self.buf[idx + 1], self.buf[idx + 2], self.buf[idx + 3]];
            idx += 4;
            Some(m)
        } else {
            None
        };

        if payload_len > MAX_WS_PAYLOAD_BYTES {
            return Err(format!("WebSocket frame payload too large: {payload_len}").into());
        }
        let total = idx + payload_len as usize;
        if !self.ensure_bytes(total)? {
            return Ok(WsEvent::Timeout);
        }
        let mut data = self.buf[idx..total].to_vec();
        self.buf.drain(..total);
        if let Some(m) = mask {
            for (i, b) in data.iter_mut().enumerate() {
                *b ^= m[i & 3];
            }
        }
        match opcode {
            0x1 => Ok(WsEvent::Text(String::from_utf8_lossy(&data).into_owned())),
            0x2 => Ok(WsEvent::Binary(data)),
            0x8 => Ok(WsEvent::Close),
            0x9 => Ok(WsEvent::Ping(data)),
            0xA => Ok(WsEvent::Pong(data)),
            _ => Ok(WsEvent::Timeout),
        }
    }
}
