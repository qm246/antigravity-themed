//! Pure-Rust Pre-Computed Sketch Contour Extractor (`AGYS` binary format).
//! Mirrors the 3-pass Chroma-Weighted Sobel + Canny NMS + 8×5 Tile-Adaptive
//! Bidirectional Contour Tracing + Ramer-Douglas-Peucker pipeline from `engine/reveal.js`,
//! moving all pixel-level heavy lifting off the Electron main thread.

use std::cmp::Ordering;

pub const AGYS_MAGIC: &[u8; 4] = b"AGYS";

/// Parses a CSS `object-position` value (e.g. `"50% 50%"`, `"center top"`, `"left 20%"`)
/// into normalized `(rx, ry)` ratios in `[0.0, 1.0]`.
pub fn parse_obj_pos_ratio(pos: &str) -> (f64, f64) {
    fn map_tok(tok: Option<&str>, def: f64) -> f64 {
        let Some(t) = tok.map(str::trim).filter(|s| !s.is_empty()) else {
            return def;
        };
        match t.to_ascii_lowercase().as_str() {
            "left" | "top" => 0.0,
            "center" => 0.5,
            "right" | "bottom" => 1.0,
            other => {
                if let Some(pct) = other.strip_suffix('%') {
                    pct.parse::<f64>()
                        .ok()
                        .filter(|v| v.is_finite())
                        .map(|v| (v / 100.0).clamp(0.0, 1.0))
                        .unwrap_or(def)
                } else {
                    def
                }
            }
        }
    }
    let mut parts = pos.split_whitespace();
    let p0 = parts.next();
    let p1 = parts.next().or(p0);
    (map_tok(p0, 0.5), map_tok(p1, 0.5))
}

/// Crops & bilinearly resamples an RGB24 buffer to match CSS `object-fit: cover` + `object-position`.
fn resample_cover_rgb(
    src: &[u8],
    src_w: usize,
    src_h: usize,
    dst_w: usize,
    dst_h: usize,
    sx: f64,
    sy: f64,
    sw: f64,
    sh: f64,
) -> Vec<u8> {
    if dst_w == src_w
        && dst_h == src_h
        && sx.abs() < 1e-3
        && sy.abs() < 1e-3
        && (sw - src_w as f64).abs() < 1e-3
        && (sh - src_h as f64).abs() < 1e-3
    {
        return src[..src_w * src_h * 3].to_vec();
    }

    let mut out = vec![0u8; dst_w * dst_h * 3];
    let max_x = (src_w - 1) as f64;
    let max_y = (src_h - 1) as f64;
    let scale_x = sw / (dst_w as f64);
    let scale_y = sh / (dst_h as f64);

    for dy in 0..dst_h {
        let fy = (sy + (dy as f64 + 0.5) * scale_y - 0.5).clamp(0.0, max_y);
        let y0 = fy.floor() as usize;
        let y1 = (y0 + 1).min(src_h - 1);
        let wy = fy - (y0 as f64);
        let iwy = 1.0 - wy;
        let row0 = y0 * src_w * 3;
        let row1 = y1 * src_w * 3;
        let dst_row = dy * dst_w * 3;

        for dx in 0..dst_w {
            let fx = (sx + (dx as f64 + 0.5) * scale_x - 0.5).clamp(0.0, max_x);
            let x0 = fx.floor() as usize;
            let x1 = (x0 + 1).min(src_w - 1);
            let wx = fx - (x0 as f64);
            let iwx = 1.0 - wx;

            let p00 = row0 + x0 * 3;
            let p10 = row0 + x1 * 3;
            let p01 = row1 + x0 * 3;
            let p11 = row1 + x1 * 3;

            let w00 = iwx * iwy;
            let w10 = wx * iwy;
            let w01 = iwx * wy;
            let w11 = wx * wy;

            let dp = dst_row + dx * 3;
            for c in 0..3 {
                let v = (src[p00 + c] as f64) * w00
                    + (src[p10 + c] as f64) * w10
                    + (src[p01 + c] as f64) * w01
                    + (src[p11 + c] as f64) * w11;
                out[dp + c] = v.round().clamp(0.0, 255.0) as u8;
            }
        }
    }
    out
}

/// Allocation-free RDP: reuses `keep`/`stack` scratch and appends kept points (scaled) straight into `out`.
#[allow(clippy::too_many_arguments)]
fn simplify_rdp_into(
    pts_x: &[f32],
    pts_y: &[f32],
    count: usize,
    eps_sq: f32,
    sx: f32,
    sy: f32,
    keep: &mut Vec<bool>,
    stack: &mut Vec<(usize, usize)>,
    out: &mut Vec<(f32, f32)>,
) -> usize {
    let start = out.len();
    if count <= 3 {
        for i in 0..count {
            out.push(((pts_x[i] * sx).clamp(0.0, 1.0), (pts_y[i] * sy).clamp(0.0, 1.0)));
        }
        return out.len() - start;
    }
    keep.clear();
    keep.resize(count, false);
    keep[0] = true;
    keep[count - 1] = true;
    stack.clear();
    stack.push((0usize, count - 1));

    while let Some((s, e)) = stack.pop() {
        if e - s <= 1 {
            continue;
        }
        let ax = pts_x[s];
        let ay = pts_y[s];
        let dx = pts_x[e] - ax;
        let dy = pts_y[e] - ay;
        let len_sq = dx * dx + dy * dy;
        let mut max_d = 0.0f32;
        let mut max_i = 0usize;
        for i in (s + 1)..e {
            let px = pts_x[i] - ax;
            let py = pts_y[i] - ay;
            let d_sq = if len_sq < 1e-9 {
                px * px + py * py
            } else {
                let t = ((px * dx + py * dy) / len_sq).clamp(0.0, 1.0);
                let cx = px - t * dx;
                let cy = py - t * dy;
                cx * cx + cy * cy
            };
            if d_sq > max_d {
                max_d = d_sq;
                max_i = i;
            }
        }
        if max_d > eps_sq && max_i > s {
            keep[max_i] = true;
            stack.push((s, max_i));
            stack.push((max_i, e));
        }
    }
    for i in 0..count {
        if keep[i] {
            out.push(((pts_x[i] * sx).clamp(0.0, 1.0), (pts_y[i] * sy).clamp(0.0, 1.0)));
        }
    }
    out.len() - start
}

struct StrokeCandidate {
    pts_start: usize,
    pts_len: usize,
    w_factor: f32,
    score: f32,
    dist_center: f32,
    cell: usize,
}

/// Extracts normalized sketch contours from an RGB24 frame and encodes them in the
/// compact `AGYS` binary format:
/// `[b'A', b'G', b'Y', b'S', count: u16_le, (w_byte: u8, n_verts: u16_le, [x_q: u16_le, y_q: u16_le] * n_verts)...]`
pub fn extract_sketch_binary(
    rgb: &[u8],
    src_w: usize,
    src_h: usize,
    view_aspect_raw: f64,
    obj_pos: &str,
    max_strokes: usize,
) -> Vec<u8> {
    if src_w < 16 || src_h < 16 || rgb.len() < src_w * src_h * 3 {
        return encode_agys(&[], &[]);
    }

    let view_aspect = view_aspect_raw.clamp(0.4, 3.5);
    let (rx, ry) = parse_obj_pos_ratio(obj_pos);
    let src_aspect = (src_w as f64) / (src_h as f64);
    let (mut sx, mut sy, mut sw, mut sh) = (0.0, 0.0, src_w as f64, src_h as f64);
    if src_aspect > view_aspect {
        sw = (src_h as f64) * view_aspect;
        sx = ((src_w as f64) - sw).max(0.0) * rx;
    } else if src_aspect < view_aspect {
        sh = (src_w as f64) / view_aspect;
        sy = ((src_h as f64) - sh).max(0.0) * ry;
    }

    // Keep native cropped sharpness without artificial upscaling (avoids halving Sobel gradients on 480x270 posters)
    let w = (sw.round() as usize).clamp(32, 840);
    let h = ((w as f64 / view_aspect).round() as usize).clamp(24, 1200);
    let data = resample_cover_rgb(rgb, src_w, src_h, w, h, sx, sy, sw, sh);

    let total_px = w * h;
    let mut mag = vec![0u16; total_px];
    let mut dir_bin = vec![0u8; total_px];
    let mut max_mag: u16 = 8;
    let row_bytes = w * 3;

    // Pass 1: 3x3 Sliding Chroma-Weighted Sobel
    for y in 2..h.saturating_sub(2) {
        let row = y * w;
        let r_top = (y - 1) * row_bytes;
        let r_mid = y * row_bytes;
        let r_bot = (y + 1) * row_bytes;

        let (p0, p1, p2) = (r_top + 3, r_mid + 3, r_bot + 3);
        let mut s_r0 = data[p0] as f32 + 2.0 * data[p1] as f32 + data[p2] as f32;
        let mut d_r0 = data[p2] as f32 - data[p0] as f32;
        let mut s_g0 = data[p0 + 1] as f32 + 2.0 * data[p1 + 1] as f32 + data[p2 + 1] as f32;
        let mut d_g0 = data[p2 + 1] as f32 - data[p0 + 1] as f32;
        let mut s_b0 = data[p0 + 2] as f32 + 2.0 * data[p1 + 2] as f32 + data[p2 + 2] as f32;
        let mut d_b0 = data[p2 + 2] as f32 - data[p0 + 2] as f32;

        let (p0, p1, p2) = (p0 + 3, p1 + 3, p2 + 3);
        let mut s_r1 = data[p0] as f32 + 2.0 * data[p1] as f32 + data[p2] as f32;
        let mut d_r1 = data[p2] as f32 - data[p0] as f32;
        let mut s_g1 = data[p0 + 1] as f32 + 2.0 * data[p1 + 1] as f32 + data[p2 + 1] as f32;
        let mut d_g1 = data[p2 + 1] as f32 - data[p0 + 1] as f32;
        let mut s_b1 = data[p0 + 2] as f32 + 2.0 * data[p1 + 2] as f32 + data[p2 + 2] as f32;
        let mut d_b1 = data[p2 + 2] as f32 - data[p0 + 2] as f32;

        for x in 2..w.saturating_sub(2) {
            let rx_pos = (x + 1) * 3;
            let (q0, q1, q2) = (r_top + rx_pos, r_mid + rx_pos, r_bot + rx_pos);
            let s_r2 = data[q0] as f32 + 2.0 * data[q1] as f32 + data[q2] as f32;
            let d_r2 = data[q2] as f32 - data[q0] as f32;
            let s_g2 = data[q0 + 1] as f32 + 2.0 * data[q1 + 1] as f32 + data[q2 + 1] as f32;
            let d_g2 = data[q2 + 1] as f32 - data[q0 + 1] as f32;
            let s_b2 = data[q0 + 2] as f32 + 2.0 * data[q1 + 2] as f32 + data[q2 + 2] as f32;
            let d_b2 = data[q2 + 2] as f32 - data[q0 + 2] as f32;

            let gx_r = s_r2 - s_r0;
            let gy_r = d_r0 + 2.0 * d_r1 + d_r2;
            let gx_g = s_g2 - s_g0;
            let gy_g = d_g0 + 2.0 * d_g1 + d_g2;
            let gx_b = s_b2 - s_b0;
            let gy_b = d_b0 + 2.0 * d_b1 + d_b2;

            s_r0 = s_r1; s_r1 = s_r2; d_r0 = d_r1; d_r1 = d_r2;
            s_g0 = s_g1; s_g1 = s_g2; d_g0 = d_g1; d_g1 = d_g2;
            s_b0 = s_b1; s_b1 = s_b2; d_b0 = d_b1; d_b1 = d_b2;

            let gx_l = 0.299 * gx_r + 0.587 * gx_g + 0.114 * gx_b;
            let gy_l = 0.299 * gy_r + 0.587 * gy_g + 0.114 * gy_b;
            let gx1 = gx_r - gx_g;
            let gy1 = gy_r - gy_g;
            let gx2 = 0.5 * (gx_r + gx_g) - gx_b;
            let gy2 = 0.5 * (gy_r + gy_g) - gy_b;

            let l_sq = gx_l * gx_l + gy_l * gy_l;
            let c1_sq = gx1 * gx1 + gy1 * gy1;
            let c2_sq = gx2 * gx2 + gy2 * gy2;
            let m = (l_sq + 0.90 * (c1_sq + c2_sq)).sqrt();
            let m_scaled = if m > 8191.0 { 65535 } else { (m * 8.0).round() as u16 };
            let idx = row + x;
            mag[idx] = m_scaled;
            if m_scaled > max_mag {
                max_mag = m_scaled;
            }

            let (gx, gy) = if 0.90 * c1_sq > l_sq && c1_sq >= c2_sq {
                (gx1, gy1)
            } else if 0.90 * c2_sq > l_sq && c2_sq > c1_sq {
                (gx2, gy2)
            } else {
                (gx_l, gy_l)
            };
            let ax = gx.abs();
            let ay = gy.abs();
            dir_bin[idx] = if ax > ay * 2.414 {
                0
            } else if ay > ax * 2.414 {
                2
            } else if gx * gy >= 0.0 {
                1
            } else {
                3
            };
        }
    }
    drop(data);

    // Pass 2: Canny Non-Maximum Suppression + 8×5 Tile Peak Tracking
    const GRID_X: usize = 8;
    const GRID_Y: usize = 5;
    let mut nms = vec![0u16; total_px];
    let mut bins = [0i32; 128];
    let mut tile_max = [0u16; GRID_X * GRID_Y];
    let mut nms_count: usize = 0;
    let margin: usize = if w >= 640 { 3 } else { 2 };
    let noise_floor: u16 = 7 * 8;
    let max_mag_f = max_mag.max(1) as f32;

    for y in margin..h.saturating_sub(margin) {
        let row = y * w;
        let ty = ((y * GRID_Y) / h).min(GRID_Y - 1);
        for x in margin..w.saturating_sub(margin) {
            let i = row + x;
            let m = mag[i];
            if m < noise_floor {
                continue;
            }
            let (m1, m2) = match dir_bin[i] {
                0 => (mag[i - 1], mag[i + 1]),
                2 => (mag[i - w], mag[i + w]),
                1 => (mag[i - w - 1], mag[i + w + 1]),
                _ => (mag[i - w + 1], mag[i + w - 1]),
            };
            if m >= m1 && m >= m2 {
                nms[i] = m;
                let b = (((m as f32 / max_mag_f) * 127.0).floor() as usize).min(127);
                bins[b] += 1;
                nms_count += 1;
                let tx = ((x * GRID_X) / w).min(GRID_X - 1);
                let t_idx = ty * GRID_X + tx;
                if m > tile_max[t_idx] {
                    tile_max[t_idx] = m;
                }
            }
        }
    }
    drop(mag);

    let mut target_edges = ((nms_count as f32 * 0.17).floor() as i32).max(140);
    let mut hi_bin = 22usize;
    for b in (1..=127).rev() {
        target_edges -= bins[b];
        if target_edges <= 0 {
            hi_bin = b;
            break;
        }
    }
    let hi_thresh = ((hi_bin as f32 / 127.0) * max_mag_f).max((20 * 8) as f32);
    let lo_thresh = (hi_thresh * 0.34).max((10 * 8) as f32);

    let mut tile_seed = [0u16; GRID_X * GRID_Y];
    let mut tile_follow = [0u16; GRID_X * GRID_Y];
    for ty in 0..GRID_Y {
        for tx in 0..GRID_X {
            let t_idx = ty * GRID_X + tx;
            let nx = (tx as f32 + 0.5) / GRID_X as f32;
            let ny = (ty as f32 + 0.5) / GRID_Y as f32;
            let in_focal = (0.25..=0.75).contains(&nx) && (0.20..=0.78).contains(&ny);
            let tmax = tile_max[t_idx] as f32;
            let min_floor = if in_focal { (22 * 8) as f32 } else { (26 * 8) as f32 };
            let adapt_cap = if in_focal { hi_thresh * 0.30 } else { hi_thresh * 0.34 };
            let seed = if tmax < min_floor {
                65535.0
            } else {
                (tmax * 0.20).min(adapt_cap).max(min_floor)
            };
            tile_seed[t_idx] = seed.round().min(65535.0) as u16;
            tile_follow[t_idx] = (seed * 0.42).round().max((7 * 8) as f32).min(65535.0) as u16;
        }
    }

    // Reuse dir_bin buffer as visited bitmap
    let visited = &mut dir_bin;
    visited.fill(0);

    let scale = (w as f32 / 920.0).clamp(0.35, 1.0);
    let max_half = ((140.0 * scale).round() as usize).clamp(48, 140);
    let mode2_min_len = ((18.0 * scale).round() as usize).clamp(8, 18);
    let short_min_len = ((6.0 * scale).round() as usize).clamp(3, 6);
    let crisp_min_len = ((3.0 * scale).round() as usize).clamp(2, 3);
    let rdp_eps_sq = (0.68 * scale * scale).clamp(0.28, 0.68);
    let eye_max_len = ((18.0 * scale).round() as usize).clamp(8, 18);

    const DIRS: [(isize, isize); 8] = [
        (-1, -1), (0, -1), (1, -1), (1, 0),
        (1, 1), (0, 1), (-1, 1), (-1, 0),
    ];

    let mut fwd_x = vec![0i16; max_half];
    let mut fwd_y = vec![0i16; max_half];
    let mut rev_x = vec![0i16; max_half];
    let mut rev_y = vec![0i16; max_half];
    let mut chain_x = vec![0.0f32; max_half * 2 + 2];
    let mut chain_y = vec![0.0f32; max_half * 2 + 2];
    let mut sm_x = vec![0.0f32; max_half * 2 + 2];
    let mut sm_y = vec![0.0f32; max_half * 2 + 2];
    let mut pts_arena: Vec<(f32, f32)> = Vec::with_capacity(max_strokes * 24);
    let mut rdp_keep: Vec<bool> = Vec::with_capacity(max_half * 2 + 2);
    let mut rdp_stack: Vec<(usize, usize)> = Vec::with_capacity(64);
    let mut candidates: Vec<StrokeCandidate> = Vec::with_capacity(max_strokes * 2);

    #[allow(clippy::too_many_arguments)]
    fn trace_half(
        start_x: usize,
        start_y: usize,
        init_dx: f32,
        init_dy: f32,
        min_edge: f32,
        w: usize,
        h: usize,
        margin: usize,
        max_half: usize,
        nms: &[u16],
        visited: &mut [u8],
        out_x: &mut [i16],
        out_y: &mut [i16],
    ) -> (usize, f32) {
        let mut cx = start_x as isize;
        let mut cy = start_y as isize;
        let mut tan_x = init_dx;
        let mut tan_y = init_dy;
        let mut steps = 0usize;
        let mut energy = 0.0f32;
        let lo_bound = margin as isize;
        let hi_x = (w - margin) as isize;
        let hi_y = (h - margin) as isize;

        while steps < max_half {
            let mut best_x = -1isize;
            let mut best_y = -1isize;
            let mut best_score = -1.0f32;
            let tan_len = if tan_x == 0.0 && tan_y == 0.0 {
                0.0
            } else {
                tan_x.hypot(tan_y)
            };

            for &(dx, dy) in &DIRS {
                let dot = if tan_len == 0.0 {
                    1.0
                } else {
                    dx as f32 * tan_x + dy as f32 * tan_y
                };
                if tan_len > 0.0 && dot < -0.18 * tan_len {
                    continue;
                }
                let nx = cx + dx;
                let ny = cy + dy;
                if nx < lo_bound || nx >= hi_x || ny < lo_bound || ny >= hi_y {
                    continue;
                }
                let ni = (ny as usize) * w + (nx as usize);
                let n_val = nms[ni] as f32;
                if visited[ni] != 0 || n_val < min_edge {
                    continue;
                }
                let align = if tan_len == 0.0 {
                    1.0
                } else {
                    1.0 + 0.55 * (dot / tan_len)
                };
                let sc = n_val * align;
                if sc > best_score {
                    best_score = sc;
                    best_x = nx;
                    best_y = ny;
                }
            }

            if best_x < 0 && tan_len > 0.0 {
                let ux = (tan_x / tan_len).round() as isize;
                let uy = (tan_y / tan_len).round() as isize;
                let gx2 = cx + ux * 2;
                let gy2 = cy + uy * 2;
                if gx2 >= lo_bound && gx2 < hi_x && gy2 >= lo_bound && gy2 < hi_y {
                    let gi = (gy2 as usize) * w + (gx2 as usize);
                    if visited[gi] == 0 && (nms[gi] as f32) >= min_edge * 0.85 {
                        best_x = gx2;
                        best_y = gy2;
                    }
                }
            }

            if best_x < 0 {
                break;
            }
            let bi = (best_y as usize) * w + (best_x as usize);
            visited[bi] = 1;
            out_x[steps] = best_x as i16;
            out_y[steps] = best_y as i16;
            energy += nms[bi] as f32;
            let step_x = (best_x - cx) as f32;
            let step_y = (best_y - cy) as f32;
            if tan_len == 0.0 {
                tan_x = step_x;
                tan_y = step_y;
            } else {
                tan_x = tan_x * 0.52 + step_x * 0.48;
                tan_y = tan_y * 0.52 + step_y * 0.48;
            }
            cx = best_x;
            cy = best_y;
            steps += 1;
        }
        (steps, energy)
    }

    let inv_w = 1.0f32 / (w as f32);
    let inv_h = 1.0f32 / (h as f32);
    let hi_norm = (hi_thresh * 1.45).max(1.0);
    let crisp_dot_floor = (hi_thresh * 0.50).max((48 * 8) as f32);

    // Pass 3: 3-mode contour mining (Primary global -> Local 8×5 tiles -> Soft continuous curves)
    for mode in 0u8..3u8 {
        for y in margin..h.saturating_sub(margin) {
            let ty = ((y * GRID_Y) / h).min(GRID_Y - 1);
            for x in margin..w.saturating_sub(margin) {
                let s_idx = y * w + x;
                if visited[s_idx] != 0 {
                    continue;
                }
                let val = nms[s_idx] as f32;
                let (seed_thresh, follow_thresh) = match mode {
                    1 => {
                        let tx = ((x * GRID_X) / w).min(GRID_X - 1);
                        let t_idx = ty * GRID_X + tx;
                        (tile_seed[t_idx] as f32, tile_follow[t_idx] as f32)
                    }
                    2 => ((21 * 8) as f32, (9 * 8) as f32),
                    _ => (hi_thresh, lo_thresh),
                };
                if val < seed_thresh {
                    continue;
                }

                visited[s_idx] = 1;
                let (fwd_len, fwd_energy) = trace_half(
                    x, y, 0.0, 0.0, follow_thresh, w, h, margin, max_half, &nms, visited, &mut fwd_x, &mut fwd_y,
                );
                let (rev_len, rev_energy) = if fwd_len > 0 {
                    let init_dx = (x as isize - fwd_x[0] as isize) as f32;
                    let init_dy = (y as isize - fwd_y[0] as isize) as f32;
                    trace_half(
                        x, y, init_dx, init_dy, follow_thresh, w, h, margin, max_half, &nms, visited, &mut rev_x, &mut rev_y,
                    )
                } else {
                    (0, 0.0)
                };

                let total_len = rev_len + 1 + fwd_len;
                let total_energy = val + fwd_energy + rev_energy;
                let avg_energy = total_energy / (total_len as f32);

                if mode == 2 {
                    if total_len < mode2_min_len {
                        continue;
                    }
                } else {
                    let min_len = if avg_energy >= crisp_dot_floor {
                        crisp_min_len
                    } else {
                        short_min_len
                    };
                    if total_len < min_len {
                        continue;
                    }
                }

                let mut p = 0usize;
                for i in (0..rev_len).rev() {
                    chain_x[p] = rev_x[i] as f32;
                    chain_y[p] = rev_y[i] as f32;
                    p += 1;
                }
                chain_x[p] = x as f32;
                chain_y[p] = y as f32;
                p += 1;
                for i in 0..fwd_len {
                    chain_x[p] = fwd_x[i] as f32;
                    chain_y[p] = fwd_y[i] as f32;
                    p += 1;
                }

                sm_x[0] = chain_x[0];
                sm_y[0] = chain_y[0];
                sm_x[total_len - 1] = chain_x[total_len - 1];
                sm_y[total_len - 1] = chain_y[total_len - 1];
                for i in 1..(total_len - 1) {
                    sm_x[i] = 0.25 * chain_x[i - 1] + 0.5 * chain_x[i] + 0.25 * chain_x[i + 1];
                    sm_y[i] = 0.25 * chain_y[i - 1] + 0.5 * chain_y[i] + 0.25 * chain_y[i + 1];
                }

                let pts_start = pts_arena.len();
                let pts_len = simplify_rdp_into(
                    &sm_x, &sm_y, total_len, rdp_eps_sq, inv_w, inv_h,
                    &mut rdp_keep, &mut rdp_stack, &mut pts_arena,
                );
                if pts_len < 2 {
                    pts_arena.truncate(pts_start);
                    continue;
                }

                let mid = pts_arena[pts_start + pts_len / 2];
                let nx = mid.0;
                let ny = mid.1;
                let dist_sq = (nx - 0.5) * (nx - 0.5) * 1.3 + (ny - 0.45) * (ny - 0.45) * 1.4;
                let gentle_bias = 0.68 + 0.70 * (-dist_sq / 0.22).exp();
                let eye_boost = if (0.34..=0.66).contains(&nx)
                    && (0.32..=0.60).contains(&ny)
                    && total_len <= eye_max_len
                {
                    1.38
                } else {
                    1.0
                };
                let w_factor = (avg_energy / hi_norm).clamp(0.18, 1.0);
                let c_tx = ((nx * GRID_X as f32).floor() as usize).min(GRID_X - 1);
                let c_ty = ((ny * GRID_Y as f32).floor() as usize).min(GRID_Y - 1);

                candidates.push(StrokeCandidate {
                    pts_start,
                    pts_len,
                    w_factor,
                    score: avg_energy * (total_len as f32).powf(0.72) * gentle_bias * eye_boost,
                    dist_center: (nx - 0.5).hypot(ny - 0.43),
                    cell: c_ty * GRID_X + c_tx,
                });
            }
        }
    }

    candidates.sort_by(|a, b| b.score.partial_cmp(&a.score).unwrap_or(Ordering::Equal));
    let mut picked: Vec<StrokeCandidate> = Vec::with_capacity(max_strokes.min(candidates.len()));
    let mut used = vec![false; candidates.len()];
    let mut cell_counts = [0usize; GRID_X * GRID_Y];
    let cell_quota = ((max_strokes * 60) / 100 / (GRID_X * GRID_Y)).max(12);

    let mut chosen_indices = Vec::with_capacity(max_strokes.min(candidates.len()));
    for (i, c) in candidates.iter().enumerate() {
        if chosen_indices.len() >= max_strokes {
            break;
        }
        if cell_counts[c.cell] < cell_quota {
            cell_counts[c.cell] += 1;
            used[i] = true;
            chosen_indices.push(i);
        }
    }
    for i in 0..candidates.len() {
        if chosen_indices.len() >= max_strokes {
            break;
        }
        if !used[i] {
            chosen_indices.push(i);
        }
    }

    let mut slots: Vec<Option<StrokeCandidate>> = candidates.into_iter().map(Some).collect();
    for idx in chosen_indices {
        if let Some(c) = slots[idx].take() {
            picked.push(c);
        }
    }
    picked.sort_by(|a, b| a.dist_center.partial_cmp(&b.dist_center).unwrap_or(Ordering::Equal));

    encode_agys(&picked, &pts_arena)
}

fn encode_agys(strokes: &[StrokeCandidate], arena: &[(f32, f32)]) -> Vec<u8> {
    let count = strokes.len().min(u16::MAX as usize);
    let est_verts: usize = strokes.iter().take(count).map(|s| s.pts_len).sum();
    let mut out = Vec::with_capacity(6 + count * 3 + est_verts * 4);
    out.extend_from_slice(AGYS_MAGIC);
    out.extend_from_slice(&(count as u16).to_le_bytes());

    for s in strokes.iter().take(count) {
        let w_byte = (s.w_factor.clamp(0.0, 1.0) * 255.0).round() as u8;
        let slice = &arena[s.pts_start..s.pts_start + s.pts_len];
        let nv = slice.len().min(u16::MAX as usize);
        out.push(w_byte);
        out.extend_from_slice(&(nv as u16).to_le_bytes());
        for &(x, y) in slice.iter().take(nv) {
            let xq = (x.clamp(0.0, 1.0) * 65535.0).round() as u16;
            let yq = (y.clamp(0.0, 1.0) * 65535.0).round() as u16;
            out.extend_from_slice(&xq.to_le_bytes());
            out.extend_from_slice(&yq.to_le_bytes());
        }
    }
    out
}

/// Validates an `AGYS` binary buffer and returns `(stroke_count, total_vertices)`.
pub fn decode_agys_summary(data: &[u8]) -> Option<(usize, usize)> {
    if data.len() < 6 || &data[0..4] != AGYS_MAGIC {
        return None;
    }
    let count = u16::from_le_bytes([data[4], data[5]]) as usize;
    let mut off = 6usize;
    let mut total_verts = 0usize;
    for _ in 0..count {
        if off + 3 > data.len() {
            return None;
        }
        let _w = data[off];
        let nv = u16::from_le_bytes([data[off + 1], data[off + 2]]) as usize;
        off += 3;
        let byte_len = nv.checked_mul(4)?;
        if off.checked_add(byte_len)? > data.len() {
            return None;
        }
        off += byte_len;
        total_verts += nv;
    }
    if off != data.len() {
        return None;
    }
    Some((count, total_verts))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_css_object_position_ratios() {
        assert_eq!(parse_obj_pos_ratio("center center"), (0.5, 0.5));
        assert_eq!(parse_obj_pos_ratio("left top"), (0.0, 0.0));
        assert_eq!(parse_obj_pos_ratio("right 25%"), (1.0, 0.25));
        assert_eq!(parse_obj_pos_ratio("80% bottom"), (0.8, 1.0));
    }

    #[test]
    fn extracts_valid_agys_binary_from_synthetic_scene() {
        let w = 240usize;
        let h = 160usize;
        let mut rgb = vec![12u8; w * h * 3];
        // Draw crisp architectural frame, diagonal beam, and a bright circle
        for y in 0..h {
            for x in 0..w {
                let p = (y * w + x) * 3;
                if (x >= 30 && x <= 110 && y >= 25 && y <= 125)
                    && (x < 36 || x > 104 || y < 31 || y > 119)
                {
                    rgb[p] = 220;
                    rgb[p + 1] = 235;
                    rgb[p + 2] = 250;
                }
                let dx = x as f32 - 170.0;
                let dy = y as f32 - 80.0;
                if dx * dx + dy * dy <= 34.0 * 34.0 {
                    rgb[p] = 56;
                    rgb[p + 1] = 189;
                    rgb[p + 2] = 248;
                }
                if (x as isize - y as isize).abs() <= 2 && x > 20 && x < 140 {
                    rgb[p] = 248;
                    rgb[p + 1] = 180;
                    rgb[p + 2] = 90;
                }
            }
        }

        let bin = extract_sketch_binary(&rgb, w, h, 1.5, "50% 50%", 1380);
        let (strokes, verts) = decode_agys_summary(&bin).expect("valid AGYS binary");
        assert!(strokes >= 4, "expected >=4 strokes, got {strokes}");
        assert!(verts >= strokes * 2);
        assert!(bin.len() < 40_000, "compact binary expected, got {} bytes", bin.len());
    }
}
