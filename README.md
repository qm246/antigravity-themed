# Antigravity Themed — Dark Studio & J.A.R.V.I.S. Edition

Trình tùy biến giao diện **Dark Studio 120Hz**, chế độ **J.A.R.V.I.S. HUD Mode** với lõi 3D **WebGL2 OffscreenCanvas**, hiệu ứng khởi động **V4 Core Ignition + AB-2 S1 Velvet Zap**, thú cưng **Pet Companion 2.0** bắn **tia sét R3 đồng bộ lõi**, nền video động `1080p`/`4K`, bộ công cụ đọc **Power Reader** và âm thanh tập trung **0 MB Web Audio** dành cho **Antigravity** — vận hành hoàn toàn ngoài nhân ứng dụng (không sửa `app.asar`) thông qua daemon native viết bằng **Rust** (`~4–5 MB RSS`).

![Antigravity Themed — J.A.R.V.I.S. V4 Boot HUD & WebGL2 Core Ignition](docs/demo.webp)

> Phát triển và mở rộng chuyên sâu (**Dark Studio Edition**) dựa trên nền tảng mã nguồn mở [antigravity-custom-theme-mod](https://github.com/furinamikuvn/antigravity-custom-theme-mod) và [antigravity-custom-theme-skill](https://github.com/giakiet22102006/antigravity-custom-theme-skill) (giấy phép MIT).

---

## Tính năng nổi bật

### 1. J.A.R.V.I.S. HUD Mode & WebGL2 OffscreenCanvas (`⌃⌥J`)
- **Màn hình khởi động J.A.R.V.I.S. Mark LXXXV (`engine/boot.js`):** Chuỗi khởi động HUD đồng tâm 3 giai đoạn (la bàn 360°, vòng năng lượng phân đoạn, telemetry hệ thống M1 Pro/RAM/Daemon, vẽ nét biểu tượng Antigravity, giọng báo tiếng Anh theo khung giờ `Welcome back, Sir.` + Sketch-Bloom Reveal trong `engine/reveal.js`). Nhấn `ESC` để bỏ qua ngay.
- **V4 Zone Storm Core Ignition & AB-2 S1 Velvet Zap (`engine/jarvis.js`):** Ngay sau khi màn boot tan, lõi 3D kích hoạt sóng xung kích **V4 Zone Storm** (hoặc **V1 Neural Wake**) kèm tổng hợp âm thanh tia sét **AB-2 S1 Velvet Zap** (kênh dry/wet dùng chung `ConvolverNode`, tự ngắt sạch khi Mute).
- **Lõi 3D WebGL2 OffscreenCanvas Worker:** Hai chế độ hiển thị **JW-4C Silk Neural** (`sphere`) và **JW-4A Malibu Silk** (`reactor`), chạy trong Dedicated Worker riêng với auto-scaling DPR, tương tác theo con trỏ chuột và phóng vòng xung năng lượng khi hoàn tất tác vụ.
- **6 Stark Tri-Color Signature Skins:** `Malibu`, `MK-85`, `F.R.I.D.A.Y.`, `Bifrost`, `Kimoyo`, `Tungsten` — tinh chỉnh **Glow** (`Dịu` / `Chuẩn` / `Rực`), mật độ khung **HUD** (`Stealth` / `Tactical` / `Full`), độ rực lõi **Chroma** (`70%–140%`), **Golden Amber Eye-Care (`⌃⌥E`)** dịu mắt cho cả hai chế độ.

### 2. Pet Companion 2.0 & Tia sét R3 đồng bộ lõi
![Pet Companion 2.0 & Core-Synced R3 Lightning](docs/demo-pet-lightning.webp)

- **Thú cưng tương tác trên khung chat (`engine/pet.js`, `engine/pet.css`):** Tự chuyển diện mạo giữa **Obsidian Shiba** (chế độ Dark Studio) và **J.A.R.V.I.S. Mini-Drone** (chế độ J.A.R.V.I.S.), hiển thị cấp độ `Lv.x`, trạng thái làm việc và bong bóng phản hồi.
- **Tia sét Canvas R3 chân thực (Wild Electrostatic Crackle):** Kết xuất hợp nhất trên `<canvas id="agy-pet-arc-stage">` 60fps — bắn tia chính từ Pet xuống viền `.surface-composer` rồi lan các tia phân nhánh dày `1.25×`, tốc độ `0.65×` ôm quanh khung nhập liệu hoặc đánh thẳng lên lõi WebGL2 trung tâm.
- **Đồng bộ bảng màu động theo lõi (`--agy-j-rgb` / `--agy-j-sec-rgb` / `--agy-j-hi-rgb`):** Mỗi lần đổi skin (`Bifrost` vàng-lam-tím, `Malibu` xanh-vàng, `Kimoyo` tím-lam…), màu tia sét và hào quang quanh khung chat tự động chuyển theo bảng màu lõi đang hoạt động.

### 3. Dark Video Studio Pro, Khung chat Matte & Chuyển Mode không đơ
![Dark Studio 4K Mode Switch, Studio Pro Side-Dock & Quick Palette](docs/demo-studio.webp)

- **Nền động 1080p/4K mượt mà (`engine/core.js`):** Giải mã GPU phần cứng (VideoToolbox trên macOS), **Smooth Loop Seam**, căn khung 9 hướng, Zoom (`100%–130%`), tương phản & bão hòa màu, lưu cache poster `.webp` (`themes/user_media/.posters/`) và tự nhớ **Profile riêng theo từng video**.
- **Khung chat Matte chống lẫn chữ:** Tăng độ đặc nền `.surface-composer` (`0.88–0.97` trên chuẩn Obsidian & `.surface-composer` matte đặc trong `jarvis.css` / `base.css`) giúp văn bản và điều khiển trong thanh nhập liệu sắc nét tuyệt đối, không bị trộn chữ từ hội thoại bên dưới.
- **Hệ thống thẩm mỹ Obsidian:** 2 preset gốc (`Midnight Obsidian`, `WLOP Cosmic`), **9 tùy chọn bảng màu** (`Theo preset`, `Obsidian Ash`, `Gothic Mist`, `Storm Indigo`, `Amber Dusk`, `Crimson Noir`, `Abyssal Pitch`, `Emerald Terminal`, `Auto-Video`, `Màu tự chọn`), **7 kiểu bong bóng tối** và **5 kiểu khung nhập liệu Obsidian Dark** (cùng 4 kiểu chuẩn).
- **Custom Theme Studio Pro (`engine/studio.js`) & Quick Command Deck (`⌃⌥K`):** Studio gồm **3 tab** (`🎬 Nền & Video`, `🎨 Màu & Khung`, `✨ Trải nghiệm`), xem trước trực tiếp 60fps và nút **◨ Dock phải** thu gọn sang cạnh phải để vừa chỉnh vừa quan sát giao diện thật. Unmount toàn bộ DOM modal khi đóng.

### 4. Tối ưu chuyển Mode, Chạy nền & Tiết kiệm RAM tối đa
- **Chuyển Mode J.A.R.V.I.S. ↔ Normal không khựng:** Gộp batch CSS variables trước crossfade, `xorshift32` `fastRand()` sinh nhiễu âm thanh, chia sẻ 1 `ConvolverNode`, sleep WebGL2 worker ngay khi đỗ nền, giãn nhịp `syncReaderTools` (`48 ms`), trì hoãn gỡ/nạp video qua rAF (`420 ms` teardown) và chuyển Studio sang render deferred `2-rAF`.
- **Ngủ đông 0% CPU/GPU khi chạy nền hoặc mất focus:**
  - Khi cửa sổ ẩn (`document.hidden`): thu bề mặt WebGL2 về `1×1` VRAM ngay lập tức, dừng canvas Pet về `0×0`, đóng kết nối SSE (`/events`), tắt các bộ đếm telemetry định kỳ.
  - Khi mất tiêu điểm (`blur`) hoặc ẩn lâu: tạm dừng vòng lặp WebGL2 giữ khung hình tĩnh, ngắt SSE sau `15 s`, rút ngắn ngủ đông video (`15 s` hidden / `35 s` blur) và kích hoạt **Auto RAM Guard / Idle Diet** giải phóng module một lần.

### 5. Power Reader, Ambient Soundscape & Tiện ích làm việc
- **Obsidian Craft & Power Reader (`engine/reader.js`, `engine/tools.js`, `engine/extras.js`):** Trang trí thẻ tiến trình AI (`worked-for-collapsible`, `step-plan`, `changed-files-card`), đồng bộ Side Panel, **Auto-Calm** khi gõ, viền sáng **Horizon Glow**, thanh tiến độ đọc, **Conversation Map**, **In-Chat Finder (`⌃⌥F`)**, **Code/Table Pro** (`Copy`, `$ Copy`, `Wrap`, `Fold`, `CSV`), **Wide Inspector**, **Image Lightbox**, **Markdown Export**, **Scratchpad (`⌃⌥D`)**, **Privacy Redact (`⌃⌥R`)**, **Wallpaper Filmstrip (`⌃⌥W`)**, **Clean Screenshot (`⌃⌥S`)**.
- **0 MB Procedural Ambient Soundscape & Ambient Clock (`engine/ambient.js`):** 3 kênh âm thanh tổng hợp trực tiếp bằng Web Audio API (**AMB-5 Starship Cabin**, **AMB-4 Midnight Rain**, **AMB-6 Crystal Wind** — 0 byte tệp âm thanh) kèm đồng hồ trang trống **Orbital / Classic** với **5 font lời chào**.

---

## Phím tắt nhanh

| Phím tắt | Chức năng |
| :--- | :--- |
| `⌃⌥J` | Bật / tắt **J.A.R.V.I.S. HUD Mode** ↔ Dark Studio (Obsidian) |
| `⌃⌥K` | Mở **Quick Command Palette** (tìm & chạy lệnh, đổi skin/video/dim) |
| `⌘⇧B` *(Win/Linux: `Ctrl+Shift+B`)* | Bật / tắt **Focus Mode** (ẩn nền & giải phóng bộ đệm GPU) |
| `⌃⌥E` | Bật / tắt **Golden Amber Eye-Care** dịu mắt |
| `⌃⌥Z` | Bật / tắt **Zen Reader Mode** (làm mờ sidebar + header) |
| `⌃⌥P` | Tạm dừng / phát tiếp video nền (giữ nguyên khung hình tĩnh) |
| `⌃⌥N` | Chuyển nhanh sang video / ảnh nền kế tiếp |
| `⌃⌥W` | Mở thanh **Filmstrip** xem & chọn nhanh cảnh nền |
| `⌃⌥↑` / `⌃⌥↓` | Tăng / giảm độ tối lớp phủ nền (`Dim`) từng bước 5% |
| `⌃⌥F` | Mở **In-Chat Finder** tìm kiếm trong cuộc trò chuyện |
| `⌃⌥L` | Đặt con trỏ vào bộ lọc danh sách hội thoại Sidebar |
| `⌃⌥G` | Nhảy nhanh qua các lượt tin nhắn đã ghim (`★`) |
| `⌃⌥,` / `⌃⌥.` | Nhảy qua lượt hội thoại trước / sau |
| `⌃⌥D` | Mở **Scratchpad** ghi chú / nháp nhanh |
| `⌃⌥R` | Bật / tắt **Privacy Redact Mode** (che thông tin nhạy cảm) |
| `⌃⌥S` | Bật / tắt **Clean Screenshot Mode** |
| `⌃⌥/` | Mở / đóng bảng tra cứu tất cả phím tắt |

---

## Kiến trúc Rust + Lazy HTTP & Bảo mật

Hệ thống gồm hai lớp tách biệt giúp vận hành độc lập khi Antigravity cập nhật:

1. **Daemon nền & HTTP Media Server thuần Rust (`src/daemon.rs`, `src/media.rs`, `agy-theme-daemon`):**
   - Biên dịch native (`opt-level = "s"`, LTO, `strip = true`), không phụ thuộc Node.js hay Python khi chạy.
   - **Đơn tiến trình:** dùng khóa POSIX `flock` trên `daemon.lock` (cộng `launchctl` trên macOS / Task Scheduler trên Windows).
   - Tự dò `DevToolsActivePort`, chỉ gắn vào trang giao diện hợp lệ (`https://127.0.0.1:*`, `workbench`, `launchpad`), bỏ `Runtime.enable` để tránh phình heap V8, dùng cơ chế hot-reload theo `(mtime, size)` và `SIGUSR1` sprint.
   - HTTP Media Server cục bộ trên `127.0.0.1:47821` hỗ trợ `Range 206`, MIME `.json` / `.webp` / `.mp4` / `.m4a`, MD5 deduplication, cache poster `/save_poster`, đồng bộ pin/nhiệt `/sys_power`, SSE `/events` và **xác thực `X-Agy-Token` + `Origin` allowlist**.
2. **Kiến trúc Lazy HTTP (`src/builder.rs`, `engine/*.js`, `engine/*.css`):**
   - `agy-theme build` đóng gói `themes/themes.json` + `engine/core.js` thành `dist/theme_payload.js` (**144,2 KB**, dưới ngân sách `200 KB`), kết hợp **11 lazy JS modules** (`studio.js`, `boot.js`, `reveal.js`, `palette.js`, `reader.js`, `jarvis.js`, `tools.js`, `ambient.js`, `inspect.js`, `pet.js`, `extras.js`) và **7 static CSS modules** (`base.css`, `reader.css`, `studio.css`, `jarvis.css`, `pet.css`, `overlays.css`, `home.css`) nén Gzip tải theo nhu cầu.
   - Đảm bảo **0 `:has()`** và **0 live `backdrop-filter: blur(...)`**, cô lập biến động vào sheet `<style id="antigravity-custom-theme-dyn">` để không re-parse toàn bộ stylesheet.

---

## Hiệu năng & Kiểm thử thực tế (đo trên macOS + Antigravity CDP)

| Hạng mục đo | Kết quả hiện tại | Ghi chú |
| :--- | :--- | :--- |
| **Payload cốt lõi (`dist/theme_payload.js`)** | **`144,2 KB`** *(ngân sách `200 KB`)* | Biên dịch trong `~22 ms` |
| **RAM Rust Daemon (`agy-theme-daemon`)** | **`~4,6–5,2 MB RSS`** (`0,0% CPU` lúc rỗi) | Đơn tiến trình qua POSIX `flock` |
| **CSS `:has()` / Live `backdrop-filter: blur()`** | **`0` / `0`** | Xác minh trực tiếp qua `agy-theme verify` |
| **Kiểm toán Selector UI (`agy-theme doctor`)** | **`10/10 [OK]` · `11/11` selector (`0` drift)** | Đủ mọi thành phần `.surface-composer`, `.bg-sidebar`, titlebar |
| **Idle Canvas / WebGL2 Background** | **Pet `0×0` px · WebGL2 `1×1` VRAM** | Tự ngắt RAF, SSE & timers khi ẩn cửa sổ |
| **Bộ kiểm thử Rust (`cargo test`)** | **`43/43 PASSED`** (`36` unit + `7` integration) | CLI, builder, auth/Range HTTP, CDP & MD5 |

---

## Cài đặt & Sử dụng

### Yêu cầu
- **Antigravity** khởi chạy với cờ `--remote-debugging-port=0` (trên macOS dùng `Antigravity Themed.app`, trên Windows lệnh `install` tự gắn cờ vào shortcut).
- **Rust toolchain (`cargo` / `rustc`)** chỉ cần khi tự biên dịch từ mã nguồn.

### 1. Tải mã nguồn & biên dịch

```bash
git clone https://github.com/qm246/antigravity-themed.git
cd antigravity-themed
cargo build --release
./target/release/agy-theme --root . build
```

### 2. Cài đặt tự khởi động

- **macOS / Linux:**

```bash
bash scripts/install-unix.sh
```

Hỗ trợ các tham số: `install` (đăng ký `LaunchAgent` / `systemd --user`), `--foreground`, `stop`, `status`, `uninstall`.

- **Windows (PowerShell):**

```powershell
.\agy-theme.bat install
# hoặc:
powershell -ExecutionPolicy Bypass -File ".\scripts\install-win.ps1"
```

### 3. Kiểm tra sức khỏe, tối ưu video & gỡ cài đặt

```bash
./target/release/agy-theme --root . status     # Xem PID, RAM daemon & cổng CDP
./target/release/agy-theme --root . verify     # Kiểm chứng live CDP (0 blur, 0 :has())
./target/release/agy-theme --root . doctor     # Kiểm toán 10 hạng mục bảo mật, selector drift & media
./target/release/agy-theme --root . themes     # Liệt kê preset có sẵn
./target/release/agy-theme --root . uninstall  # Dừng daemon, gỡ tự khởi động & trả giao diện gốc
```

**Tiện ích bổ trợ trên macOS (`scripts/`):**
- `bash scripts/optimize-video.sh <file.mp4>` — tối ưu video nền H.264/HEVC VideoToolbox gọn nhẹ, giảm tải GPU.
- `bash scripts/backup-theme.sh` — sao lưu cấu hình `theme_config.json` và thư viện media cá nhân.

Mở bảng tùy chỉnh trong Antigravity bằng nút **✦ Custom theme** trên thanh bên trái hoặc nhấn `⌃⌥K`.

---

## Cấu trúc thư mục

```text
.
├── src/
│   ├── lib.rs                 # Thư viện agy_theme & UTC timestamp helper
│   ├── main.rs                # CLI agy-theme (build, daemon, start, stop, status, install, uninstall, verify, doctor, themes)
│   ├── bin/daemon.rs          # Binary chạy ngầm agy-theme-daemon
│   ├── builder.rs             # Đóng gói theme_payload.js + 11 lazy JS modules + 7 static CSS modules
│   ├── media.rs               # HTTP Media Server thuần std::net (Range 206, X-Agy-Token + Origin lock, MD5 dedup, /save_poster, /sys_power, SSE /events)
│   ├── daemon.rs              # Vòng lặp CDP sessions, POSIX flock, hot-reload theo (mtime, size), SIGUSR1 sprint
│   ├── cdp.rs                 # HTTP /json, filter target Antigravity, verify_live, selector-drift audit
│   ├── ws.rs                  # RFC 6455 WebSocket client thuần Rust
│   ├── config.rs              # Ghi/ghép atomic theme_config.json & xoay vòng daemon.log
│   ├── gzip.rs                # Nén Gzip thuần Rust phục vụ cache lazy module HTTP
│   ├── installer.rs           # Cài/gỡ LaunchAgent, Windows Task Scheduler, systemd & agy-theme doctor
│   ├── md5.rs                 # RFC 1321 MD5 streaming 64 KiB
│   ├── paths.rs               # Tự dò root, DevToolsActivePort và sibling binaries
│   ├── sketch.rs              # Bộ trích xuất edge sketch server-side
│   └── sys.rs                 # POSIX flock, SIGUSR1, macOS Low Power check, Win32/Unix PID & memory stats
├── engine/
│   ├── core.js                # Lõi giao diện runtime (video/image bg, opaque matte composer, mode switch, RAM guard & idle diet)
│   ├── jarvis.js              # WebGL2 OffscreenCanvas Worker Core, V4 Ignition, AB-2 S1 Velvet Zap & telemetry
│   ├── pet.js                 # Pet Companion 2.0 & hệ thống tia sét R3 đồng bộ màu lõi trên Canvas thống nhất
│   ├── studio.js              # Custom Theme Studio Pro (3 tab, Live Stage Preview, Side-Dock)
│   ├── boot.js                # J.A.R.V.I.S. Holographic Boot HUD & Obsidian Boot
│   ├── reveal.js              # Sketch-Bloom Contour Reveal
│   ├── palette.js             # Quick Command Palette (⌃⌥K) & Cheat Sheet (⌃⌥/)
│   ├── reader.js              # Obsidian Craft, Code/Table Pro, Conversation Map, Auto-Calm & Horizon Glow
│   ├── ambient.js             # Procedural Web Audio Soundscape (AMB-4/5/6), System Inspector & Ambient Clock
│   ├── tools.js, extras.js, inspect.js  # In-Chat Finder, Filmstrip, Scratchpad, Redact Mode & Lightbox/Export
│   └── *.css                  # 7 stylesheet tĩnh tách lớp (base, reader, studio, jarvis, pet, overlays, home)
├── scripts/
│   ├── install-unix.sh        # Cài đặt LaunchAgent / systemd cho macOS & Linux
│   ├── install-win.ps1        # Cài đặt Scheduled Task & shortcut cho Windows
│   ├── optimize-video.sh      # Tối ưu video live wallpaper cho VideoToolbox / GPU
│   ├── vt_smooth.m            # Helper làm mượt vòng lặp VideoToolbox trên macOS
│   └── backup-theme.sh        # Sao lưu cấu hình & thư viện media
├── tests/
│   └── integration_tests.rs   # 7 kiểm thử tích hợp (CLI, Lazy HTTP builder, HTTP auth/Range/upload, CDP & MD5)
├── themes/
│   ├── themes.json            # 2 base preset (Midnight Obsidian, WLOP Cosmic)
│   ├── assets/                # Icon, Starfield boot, giọng báo J.A.R.V.I.S. (.m4a), SVG ornament
│   └── user_media/            # Thư viện video/ảnh cá nhân người dùng (gitignored) & .posters/ cache
├── docs/
│   ├── demo.webp              # Demo J.A.R.V.I.S. V4 Boot HUD -> Core Ignition -> Live WebGL2 Core
│   ├── demo-pet-lightning.webp# Demo Pet Companion 2.0 + tia sét R3 đồng bộ theo 3 skin J.A.R.V.I.S.
│   └── demo-studio.webp       # Demo chuyển mode mượt ⌃⌥J + Dark Studio 4K + Studio Pro Dock + Quick Palette
├── references/
│   └── theme-schema.md        # Đặc tả cấu trúc themes.json
├── agy-theme.bat              # Trình khởi chạy nhanh trên Windows
├── Cargo.toml                 # Khai báo crate agy-theme (release LTO + strip + opt-level="s")
├── SKILL.md                   # Đặc tả cấu trúc Skill
└── LICENSE                    # Giấy phép MIT
```

---

## Giấy phép

Phát hành theo giấy phép **MIT** — xem chi tiết trong [LICENSE](LICENSE).
