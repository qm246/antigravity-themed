# Antigravity Themed — Dark Studio Edition

Trình tùy biến giao diện **Dark Studio 120fps**, hình nền video động (`1080p`/`4K`), màn hình khởi động holographic **J.A.R.V.I.S. HUD**, bộ công cụ đọc chuyên sâu **Power Reader** và âm thanh tập trung **0 MB Web Audio** dành cho **Antigravity** — vận hành hoàn toàn ngoài nhân ứng dụng (không sửa `app.asar`) thông qua daemon native viết bằng **Rust** (`~2,1 MB RAM`).

![Antigravity Themed — J.A.R.V.I.S. Boot HUD, Sketch Reveal, Dark Studio & Quick Palette](docs/demo.webp)

> Phát triển và mở rộng chuyên sâu (**Dark Studio Edition**) dựa trên nền tảng mã nguồn mở [antigravity-custom-theme-mod](https://github.com/furinamikuvn/antigravity-custom-theme-mod) và [antigravity-custom-theme-skill](https://github.com/giakiet22102006/antigravity-custom-theme-skill) (giấy phép MIT).

---

## Tính năng nổi bật

### 1. Màn hình khởi động & Hiệu ứng chuyển cảnh
- **J.A.R.V.I.S. Holographic Boot HUD (`engine/boot.js`):** Giao diện khởi động ~3 giây lấy cảm hứng Mark LXXXV không cần chạm chuột — 4 vòng Arc-Reactor SVG đồng tâm (la bàn 360°, vòng năng lượng phân đoạn, radar quét, khung khóa mục tiêu), cánh telemetry hai bên, vẽ nét logo Antigravity, xác thực `VERIFYING IDENTITY · <OPERATOR>` rồi bung sóng khóa mục tiêu chào **`Welcome back, Sir.`** kèm dòng trạng thái theo khung giờ và hợp âm Web Audio nhẹ. Nhấn `ESC` / `Enter` để bỏ qua ngay.
- **Sketch-Bloom Reveal (`engine/reveal.js`):** Tự động trích xuất đường viền đa kênh màu trực tiếp từ khung hình video/ảnh nền hiện tại rồi loang mượt sang hình nền thật sau khi boot hoàn tất.
- **5 kiểu Font lời chào trang trống (`engine/reader.js`):** `Stark Display (SF Pro Light)` với ánh kim platinum-cyan mặc định, `Editorial Serif (New York)`, `Geometric (Avenir Next)`, `J.A.R.V.I.S. (SF Mono)` và `Viết tay (Mali)`.
- **Obsidian Crossfade Curtain:** Hiệu ứng chuyển màn mượt `260 ms` khi đổi theme, bảng màu hoặc chế độ tập trung.

### 2. Dark Video Studio & Live Wallpaper Engine
- **Nền động 1080p/4K mượt mà (`engine/core.js`):** Giải mã bằng GPU phần cứng (VideoToolbox trên macOS), hỗ trợ **Smooth Loop Seam**, chỉnh tốc độ (`0.5×` – `1.5×`), căn khung 9 hướng, Zoom (`100%–130%`), độ tương phản & bão hoà màu, **Auto-Rotate Playlist** và tự nhớ **Profile riêng theo từng video**.
- **Tối ưu tài nguyên thông minh:** Tự tạo và lưu cache poster `.webp` (`themes/user_media/.posters/`), tự động tạm dừng video khi chuyển cửa sổ (`pauseOnBlur`), khi ẩn cửa sổ (`document.hidden`), khi pin yếu hoặc bật **macOS Low Power Mode** (`batterySaver`), và giải phóng hoàn toàn bộ đệm GPU khi bật **Focus Mode (`⌘⇧B`)**.
- **Hệ thống thẩm mỹ Dark Studio:** 2 base theme đi kèm (`Midnight Obsidian`, `WLOP Cosmic`), **9 bảng màu UI** (`Obsidian Ash`, `Gothic Mist`, `Storm Indigo`, `Amber Dusk`, `Crimson Noir`, `Abyssal Pitch`, `Emerald Terminal`, `Adaptive`, `Custom`), **7 kiểu bong bóng tin nhắn tối** và **5 kiểu khung nhập liệu Obsidian**.

### 3. Custom Theme Studio Pro & Quick Palette
- **Studio Pro 4 tab (`engine/studio.js`):** Phân tách gọn gàng (`Nền & Video`, `Màu & Khung`, `Trải nghiệm`, `Nâng cao`) kèm **Live Stage Preview 60fps**, **Visual Preset Cards** và chế độ **Live Right Side-Dock (`◨ Dock phải` 440 px)** để vừa chỉnh thông số vừa quan sát trực tiếp giao diện chat. Unmount hoàn toàn DOM modal khi đóng (0 node thừa lúc rỗi).
- **Quick Theme Palette (`engine/palette.js`, `⌃⌥K`):** Bảng lệnh nhanh cho phép đổi preset, chuyển video, chỉnh độ tối (`dim 65`), bật Zen Reader, Focus Mode hoặc chuyển âm thanh nền chỉ bằng bàn phím.

### 4. Obsidian Visual Craft, Power Reader & Focus Studio
- **Obsidian Craft (`engine/reader.js`):** Tinh chỉnh các thẻ tiến trình AI (`worked-for-collapsible`, `step-plan`, `changed-files-card`), đồng bộ giao diện Artifact / Side Panel, **Auto-Calm** làm dịu nền khi đang gõ, viền sáng **Horizon Glow**, thanh tiến độ đọc, Scroll-Spy mục lục và badge liên kết `file://`.
- **Code Block Pro & Table Pro:** Nút `Copy`, `$ Copy` (tự lọc dấu nhắc shell `$`), `Wrap`, `Fold` khối code dài, `Copy MD`, `CSV` cho bảng Markdown, cùng **Wide Inspector** mở rộng 92% chiều ngang màn hình.
- **Study Kit:** Tìm kiếm nhanh trong hội thoại (**In-Chat Finder**, `⌃⌥F`), **Conversation Map** hỗ trợ ghim lượt hỏi (`Pin`), **Image Lightbox** xem ảnh phóng to và **Markdown Export** xuất toàn bộ cuộc trò chuyện.
- **Immersive Focus Studio:** **Ambient Zen Clock** trên màn hình hội thoại mới, **0 MB Procedural Ambient Soundscape** (mưa rừng thông `Rain`, `Brown Noise`, gió đêm `Wind` tổng hợp trực tiếp bằng Web Audio API — 0 byte tệp âm thanh), **Mini Pomodoro Timer** (`25/5`, `50/10`, `15/3`) và **Edge Micro-HUD** kín đáo ở góc phải.

---

## Phím tắt nhanh

| Phím tắt | Chức năng |
| :--- | :--- |
| `⌃⌥K` | Mở **Quick Theme Palette** (tìm & chạy lệnh nhanh) |
| `⌘⇧B` *(Win/Linux: `Ctrl+Shift+B`)* | Bật / tắt **Focus Mode** (ẩn nền & giải phóng bộ đệm video GPU) |
| `⌃⌥Z` | Bật / tắt **Zen Reader Mode** (làm mờ sidebar + header, tối sâu nền) |
| `⌃⌥P` | Tạm dừng / phát tiếp video nền (giữ nguyên khung hình sắc nét) |
| `⌃⌥]` | Chuyển sang video tiếp theo trong thư viện |
| `⌃⌥↑` / `⌃⌥↓` | Tăng / giảm độ tối lớp phủ nền (`Dim`) từng bước 5% |
| `⌃⌥F` | Mở **In-Chat Finder** tìm kiếm trong cuộc trò chuyện |
| `⌃⌥[` / `⌃⌥'` | Nhảy nhanh giữa các lượt hội thoại |

---

## Kiến trúc Rust + Lazy HTTP & Bảo mật

Hệ thống gồm hai lớp độc lập giúp tương thích bền vững khi Antigravity cập nhật phiên bản mới:

1. **Daemon nền & HTTP Media Server thuần Rust (`src/daemon.rs`, `src/media.rs`, `agy-theme-daemon`):**
   - Biên dịch native (`opt-level = "s"`, LTO, `strip = true`), chỉ liên kết động `libSystem` trên macOS / Win32 API trên Windows — **không cần Node.js hay Python khi vận hành**.
   - **Đơn tiến trình tuyệt đối:** dùng khoá kernel POSIX `flock` trên `daemon.lock` (cộng với `launchctl kickstart -k` trên macOS / Scheduled Task trên Windows) để triệt tiêu hoàn toàn tình trạng chạy trùng daemon.
   - Tự dò `DevToolsActivePort`, chỉ gắn vào trang giao diện hợp lệ (`https://127.0.0.1:*`, `workbench`, `launchpad`), bỏ `Runtime.enable` để tránh giữ heap V8, và giảm nhịp quét rỗi xuống `3 s` (có tín hiệu `SIGUSR1` kích hoạt chế độ sprint `35 ms` khi mở app qua `Antigravity Themed.app`).
   - HTTP Media Server cục bộ trên `127.0.0.1:47821` hỗ trợ `Range 206` theo luồng 64 KiB, băm MD5 chống tải trùng, lưu cache poster `/save_poster`, đồng bộ trạng thái pin/Low Power `/sys_power`, và **khoá bảo mật `X-Agy-Token` + kiểm tra `Origin` allowlist** (trả `403` cho mọi truy cập trái phép).
2. **Kiến trúc Lazy HTTP 6 module (`src/builder.rs`, `engine/*.js`):**
   - `agy-theme build` biên dịch `themes/themes.json` + `engine/core.js` thành `dist/theme_payload.js` gọn nhẹ (**106,2 KB**, dưới ngưỡng `120 KB`), đồng thời đóng gói 5 module tải theo nhu cầu: `studio.js`, `reader.js`, `palette.js`, `boot.js`, `reveal.js`.
   - Duy trì **0 `:has()`**, **0 live `backdrop-filter: blur(...)`**, **0 selector toàn cục `*`**, cô lập các rule thanh trượt động vào thẻ `<style id="antigravity-custom-theme-dyn">` (~607 B) để kéo thanh trượt đạt 120fps mà không re-parse toàn bộ stylesheet.

---

## Hiệu năng thực tế (đo trên macOS + Antigravity CDP)

| Hạng mục đo | Kết quả Dark Studio Edition | Ghi chú |
| :--- | :--- | :--- |
| **RAM Rust Daemon (`agy-theme-daemon`)** | **`2,12 MB RSS`** (`0,0% CPU` lúc rỗi) | 1 tiến trình duy nhất qua POSIX `flock` |
| **Payload cốt lõi (`dist/theme_payload.js`)** | **`106,2 KB`** (`108,7 KB` / giới hạn `120 KB`) | Giảm **62%** so với bản `278,6 KB` cũ nhờ tách 5 lazy module |
| **Active `<style>` / Dynamic `<style>`** | **`12,3 KB`** / **`607 B`** | Kéo slider chỉ cập nhật sheet 607 B, không re-parse CSS chính |
| **Thời gian `applyTheme()` (kéo slider / no-op)** | **`0,14 – 2,0 ms`** *(no-op `0,23 ms`)* | Giảm từ `28,6 – 51,4 ms` |
| **Thời gian `syncAll()` vòng đọc DOM** | **`0,05 ms`** (`0` layout, `0` recalc) | Cache shell & mainBody, bỏ toàn bộ forced reflow |
| **CSS `:has()` / Live `blur()` / Universal `*`** | **`0` / `0` / `0`** | Không làm tụt khung hình khi cuộn hội thoại dài |
| **Idle Canvas & Hidden Texture (Video Mode)** | **`0×0` px** · `shellBgHasUrl: false` | Không cấp phát bitmap canvas thừa hay texture ảnh tĩnh ẩn sau video |
| **Dung lượng cài đặt (2 binary Rust + launcher)** | **`1,2 MB`** (`target/`) · **`256 KB`** (`.app`) | Không nhân bản `Antigravity.app` |

---

## Cài đặt & Sử dụng

### Yêu cầu
- **Antigravity** khởi chạy với cờ `--remote-debugging-port=0` (trên macOS dùng `Antigravity Themed.app`, trên Windows lệnh `install` tự gắn cờ vào shortcut).
- **Rust toolchain (`cargo` / `rustc`)** chỉ cần khi tự biên dịch lần đầu từ mã nguồn. Sau khi có 2 tệp thực thi trong `target/release/`, có thể dọn tệp build trung gian và vận hành hoàn toàn không cần Cargo/Node/Python.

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

Hỗ trợ các lệnh: `install` (đăng ký `LaunchAgent` trên macOS / `systemd --user` trên Linux), `--foreground`, `stop`, `status`, `uninstall`.

- **Windows (PowerShell):**

```powershell
.\agy-theme.bat install
# hoặc:
powershell -ExecutionPolicy Bypass -File ".\scripts\install-win.ps1"
```

### 3. Kiểm tra sức khoẻ, tối ưu video & gỡ cài đặt

```bash
./target/release/agy-theme --root . status     # Xem PID, RAM daemon & cổng CDP
./target/release/agy-theme --root . verify     # Kiểm chứng live CDP (0 blur, 0 :has())
./target/release/agy-theme --root . doctor     # Kiểm toán 10 hạng mục bảo mật, selector drift & media
./target/release/agy-theme --root . themes     # Liệt kê preset có sẵn
./target/release/agy-theme --root . uninstall  # Dừng daemon, gỡ tự khởi động & trả giao diện gốc
```

**Tiện ích bổ trợ trên macOS (`scripts/`):**
- `bash scripts/optimize-video.sh <file.mp4>` — tối ưu video nền sang 1080p H.264/HEVC VideoToolbox gọn nhẹ, giảm tải GPU.
- `bash scripts/backup-theme.sh` — sao lưu cấu hình `theme_config.json` và thư viện media cá nhân.

Mở bảng tuỳ chỉnh trong Antigravity bằng nút **✦ Custom theme** trên thanh bên trái hoặc nhấn `⌃⌥K`.

---

## Cấu trúc thư mục

```text
.
├── src/
│   ├── lib.rs                 # Thư viện agy_theme & UTC timestamp helper
│   ├── main.rs                # CLI agy-theme (build, daemon, start, stop, status, install, uninstall, verify, doctor, themes)
│   ├── bin/daemon.rs          # Binary chạy ngầm agy-theme-daemon
│   ├── builder.rs             # Trình đóng gói Lazy HTTP payload + 5 lazy modules (JS/CSS compactor)
│   ├── media.rs               # HTTP Media Server thuần std::net (Range 206, X-Agy-Token + Origin lock, MD5 dedup, /save_poster, /sys_power)
│   ├── daemon.rs              # Vòng lặp CDP sessions, POSIX flock đơn tiến trình, hot-reload theo (mtime, size), SIGUSR1 sprint
│   ├── cdp.rs                 # HTTP /json, filter target Antigravity, verify_live, selector-drift audit
│   ├── ws.rs                  # RFC 6455 WebSocket client thuần Rust
│   ├── config.rs              # Ghi/ghép atomic theme_config.json & xoay vòng daemon.log
│   ├── installer.rs           # Cài/gỡ LaunchAgent, Windows Task Scheduler, systemd & agy-theme doctor
│   ├── md5.rs                 # RFC 1321 MD5 streaming 64 KiB
│   ├── paths.rs               # Tự dò root, DevToolsActivePort và sibling binaries
│   └── sys.rs                 # POSIX flock, SIGUSR1, macOS Low Power check, Win32/Unix PID & memory stats
├── engine/
│   ├── core.js                # Lõi giao diện runtime (106 KB compiled, 0 :has(), 0 live blur, 0 universal *)
│   ├── studio.js              # Custom Theme Studio Pro (4 tab, Live Stage Preview, Side-Dock 440px)
│   ├── reader.js              # Obsidian Craft, Code/Table Pro, Wide Inspector, Finder, Lightbox, Soundscape, Pomodoro, Micro-HUD
│   ├── palette.js             # Quick Theme Palette (Ctrl+Option+K)
│   ├── boot.js                # J.A.R.V.I.S. Holographic Boot HUD (Arc-Reactor rings, verify Operator → Welcome back, Sir.)
│   └── reveal.js              # Sketch-Bloom Contour Reveal (edge tracing trực tiếp từ khung hình)
├── scripts/
│   ├── install-unix.sh        # Cài đặt LaunchAgent / systemd cho macOS & Linux
│   ├── install-win.ps1        # Cài đặt Scheduled Task & shortcut cho Windows
│   ├── optimize-video.sh      # Tối ưu video live wallpaper cho VideoToolbox / GPU
│   └── backup-theme.sh        # Sao lưu cấu hình & thư viện media
├── tests/
│   └── integration_tests.rs   # Kiểm thử tự động CLI, Lazy HTTP builder, HTTP auth/Range/upload, CDP & MD5
├── themes/
│   ├── themes.json            # 2 base preset (Midnight Obsidian, WLOP Cosmic)
│   ├── assets/                # Ảnh/icon mặc định, Starfield boot, phông Mali WOFF2, SVG ornament
│   └── user_media/            # Thư viện video/ảnh cá nhân người dùng (gitignored) & .posters/ cache
├── docs/
│   └── demo.webp              # Ảnh động minh hoạ Endfield Boot, Sketch Reveal, Studio Pro & Quick Palette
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
