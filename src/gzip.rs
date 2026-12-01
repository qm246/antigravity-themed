//! Zero-dependency pure-Rust RFC 1952 + RFC 1951 (LZ77 + Fixed Huffman) gzip compressor.
//! Used to pre-compress static CSS & lazy JS assets in the daemon's RAM cache without
//! introducing external crates or additional dynamic libraries.

const HASH_BITS: usize = 12;
const HASH_SIZE: usize = 1 << HASH_BITS;
const MAX_DIST: usize = 32_768;
const MAX_MATCH: usize = 258;
const MAX_CHAIN: usize = 16;

const LEN_BASE: [u16; 29] = [
    3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131,
    163, 195, 227, 258,
];
const LEN_EXTRA: [u8; 29] = [
    0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0,
];

const DIST_BASE: [u16; 30] = [
    1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537,
    2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577,
];
const DIST_EXTRA: [u8; 30] = [
    0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13,
    13,
];

const CRC32_TABLE: [u32; 256] = {
    let mut t = [0u32; 256];
    let mut i = 0usize;
    while i < 256 {
        let mut c = i as u32;
        let mut k = 0;
        while k < 8 {
            c = if (c & 1) != 0 {
                (c >> 1) ^ 0xEDB8_8320
            } else {
                c >> 1
            };
            k += 1;
        }
        t[i] = c;
        i += 1;
    }
    t
};

fn crc32_ieee(data: &[u8]) -> u32 {
    let mut crc = 0xFFFF_FFFFu32;
    for &b in data {
        crc = CRC32_TABLE[((crc ^ b as u32) & 0xFF) as usize] ^ (crc >> 8);
    }
    !crc
}

#[inline]
fn reverse_bits(mut v: u32, n: u8) -> u32 {
    let mut out = 0u32;
    for _ in 0..n {
        out = (out << 1) | (v & 1);
        v >>= 1;
    }
    out
}

struct BitWriter {
    buf: Vec<u8>,
    acc: u64,
    bits: u8,
}

impl BitWriter {
    fn with_capacity(cap: usize) -> Self {
        Self {
            buf: Vec::with_capacity(cap),
            acc: 0,
            bits: 0,
        }
    }

    #[inline]
    fn write_bits(&mut self, val: u32, n: u8) {
        self.acc |= (val as u64) << self.bits;
        self.bits += n;
        while self.bits >= 8 {
            self.buf.push((self.acc & 0xFF) as u8);
            self.acc >>= 8;
            self.bits -= 8;
        }
    }

    #[inline]
    fn write_huff_litlen(&mut self, sym: u16) {
        let (code, len) = if sym <= 143 {
            (0x30u32 + sym as u32, 8u8)
        } else if sym <= 255 {
            (0x190u32 + (sym as u32 - 144), 9u8)
        } else if sym <= 279 {
            (sym as u32 - 256, 7u8)
        } else {
            (0xC0u32 + (sym as u32 - 280), 8u8)
        };
        self.write_bits(reverse_bits(code, len), len);
    }

    #[inline]
    fn write_huff_dist(&mut self, sym: u8) {
        self.write_bits(reverse_bits(sym as u32, 5), 5);
    }

    fn flush_byte(&mut self) {
        if self.bits > 0 {
            self.buf.push((self.acc & 0xFF) as u8);
            self.acc = 0;
            self.bits = 0;
        }
    }
}

#[inline]
fn hash3(b0: u8, b1: u8, b2: u8) -> usize {
    let v = ((b0 as u32) << 16) | ((b1 as u32) << 8) | (b2 as u32);
    ((v.wrapping_mul(0x1E35_A7BD)) >> (32 - HASH_BITS)) as usize
}

/// Compresses `input` into a standard RFC 1952 gzip byte stream.
pub fn compress_gzip(input: &[u8]) -> Vec<u8> {
    let mut bw = BitWriter::with_capacity(input.len() / 2 + 32);
    // RFC 1952 10-byte gzip header (ID1, ID2, CM=8 deflate, FLG=0, MTIME=0, XFL=0, OS=255)
    bw.buf
        .extend_from_slice(&[0x1F, 0x8B, 0x08, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xFF]);

    // Single final fixed-Huffman deflate block: BFINAL=1, BTYPE=01 -> 0b011 = 3
    bw.write_bits(0b011, 3);

    let n = input.len();
    let mut head = vec![u32::MAX; HASH_SIZE];
    let mut prev = vec![u32::MAX; MAX_DIST];

    let mut pos = 0usize;
    while pos < n {
        let mut best_len = 0usize;
        let mut best_dist = 0usize;

        if pos + 3 <= n {
            let h = hash3(input[pos], input[pos + 1], input[pos + 2]);
            let mut cand = head[h];
            prev[pos & (MAX_DIST - 1)] = cand;
            head[h] = pos as u32;

            let max_len = MAX_MATCH.min(n - pos);
            let mut steps = 0usize;
            while cand != u32::MAX && steps < MAX_CHAIN {
                let cpos = cand as usize;
                let dist = pos - cpos;
                if dist == 0 || dist > MAX_DIST {
                    break;
                }
                if input[cpos + best_len] == input[pos + best_len]
                    && input[cpos] == input[pos]
                    && input[cpos + 1] == input[pos + 1]
                    && input[cpos + 2] == input[pos + 2]
                {
                    let mut mlen = 3usize;
                    while mlen < max_len && input[cpos + mlen] == input[pos + mlen] {
                        mlen += 1;
                    }
                    if mlen > best_len {
                        best_len = mlen;
                        best_dist = dist;
                        if best_len == max_len {
                            break;
                        }
                    }
                }
                let next_cand = prev[cpos & (MAX_DIST - 1)];
                if next_cand >= cand {
                    break;
                }
                cand = next_cand;
                steps += 1;
            }
        }

        if best_len >= 3 {
            // Emit length symbol
            let mut li = 0usize;
            while li + 1 < LEN_BASE.len() && (LEN_BASE[li + 1] as usize) <= best_len {
                li += 1;
            }
            bw.write_huff_litlen(257 + li as u16);
            if LEN_EXTRA[li] > 0 {
                bw.write_bits((best_len - LEN_BASE[li] as usize) as u32, LEN_EXTRA[li]);
            }

            // Emit distance symbol
            let mut di = 0usize;
            while di + 1 < DIST_BASE.len() && (DIST_BASE[di + 1] as usize) <= best_dist {
                di += 1;
            }
            bw.write_huff_dist(di as u8);
            if DIST_EXTRA[di] > 0 {
                bw.write_bits((best_dist - DIST_BASE[di] as usize) as u32, DIST_EXTRA[di]);
            }

            // Insert skipped positions into hash chain for stronger compression ratio
            let end_pos = (pos + best_len).min(n);
            let mut p = pos + 1;
            while p < end_pos && p + 3 <= n {
                let h = hash3(input[p], input[p + 1], input[p + 2]);
                prev[p & (MAX_DIST - 1)] = head[h];
                head[h] = p as u32;
                p += 1;
            }
            pos = end_pos;
        } else {
            bw.write_huff_litlen(input[pos] as u16);
            pos += 1;
        }
    }

    // End-of-block symbol (256)
    bw.write_huff_litlen(256);
    bw.flush_byte();

    // RFC 1952 8-byte trailer: CRC32 + ISIZE (mod 2^32)
    let crc = crc32_ieee(input);
    bw.buf.extend_from_slice(&crc.to_le_bytes());
    bw.buf.extend_from_slice(&(input.len() as u32).to_le_bytes());
    bw.buf
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    use std::process::{Command, Stdio};

    fn gunzip_system(gz: &[u8]) -> Vec<u8> {
        let mut child = Command::new("/usr/bin/gzip")
            .args(["-dc"])
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .spawn()
            .expect("spawn /usr/bin/gzip");
        child.stdin.as_mut().unwrap().write_all(gz).unwrap();
        let out = child.wait_with_output().unwrap();
        assert!(
            out.status.success(),
            "gzip -dc failed: {}",
            String::from_utf8_lossy(&out.stderr)
        );
        out.stdout
    }

    #[test]
    fn gzip_roundtrips_edge_cases_and_real_css() {
        let cases: Vec<Vec<u8>> = vec![
            b"".to_vec(),
            b"a".to_vec(),
            b"hello world hello world hello world!".to_vec(),
            (0..4096usize).map(|i| ((i * 73 + 19) & 0xff) as u8).collect(),
        ];
        for src in cases {
            let gz = compress_gzip(&src);
            let dec = gunzip_system(&gz);
            assert_eq!(dec, src);
        }
        let real_css = std::fs::read(std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("engine/reader.css"))
            .expect("read engine/reader.css");
        let gz_css = compress_gzip(&real_css);
        assert_eq!(gunzip_system(&gz_css), real_css);
        assert!(
            gz_css.len() * 100 < real_css.len() * 45,
            "expected >55% compression on reader.css, got {} -> {}",
            real_css.len(),
            gz_css.len()
        );
    }

    #[test]
    fn crc32_ieee_matches_known_vectors() {
        assert_eq!(crc32_ieee(b""), 0);
        assert_eq!(crc32_ieee(b"123456789"), 0xCBF4_3926);
    }
}
