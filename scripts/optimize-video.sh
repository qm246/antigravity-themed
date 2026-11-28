#!/usr/bin/env bash
set -euo pipefail

# Optimize live-wallpaper videos for Antigravity on Apple Silicon using native macOS VideoToolbox (/usr/bin/avconvert).
# Usage:
#   ./scripts/optimize-video.sh <input.mp4|mov|webm> [--preset 1080p|720p|hevc1080p] [--start SEC] [--duration SEC] [--install] [-o output.mp4]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
USER_MEDIA_DIR="$REPO_ROOT/themes/user_media"

usage() {
  cat <<'EOF'
Usage:
  optimize-video.sh <input_video> [options]

Options:
  --preset <1080p|720p|hevc1080p>  Hardware VideoToolbox preset (default: 1080p H.264)
  --start <seconds>                Optional trim start offset
  --duration <seconds>             Optional trim duration
  -o, --output <path.mp4>          Explicit output file path
  --install                        Save optimized MP4 directly into themes/user_media/
  -h, --help                       Show this help
EOF
}

if [ $# -lt 1 ]; then
  usage
  exit 1
fi

INPUT=""
PRESET_KEY="1080p"
START_SEC=""
DUR_SEC=""
OUTPUT=""
INSTALL_MEDIA=0

while [ $# -gt 0 ]; do
  case "$1" in
    -h|--help) usage; exit 0 ;;
    --preset) PRESET_KEY="${2:-}"; shift 2 ;;
    --start) START_SEC="${2:-}"; shift 2 ;;
    --duration) DUR_SEC="${2:-}"; shift 2 ;;
    -o|--output) OUTPUT="${2:-}"; shift 2 ;;
    --install) INSTALL_MEDIA=1; shift ;;
    -*)
      echo "[optimize-video] Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
    *)
      if [ -z "$INPUT" ]; then
        INPUT="$1"
      else
        echo "[optimize-video] Unexpected argument: $1" >&2
        exit 1
      fi
      shift
      ;;
  esac
done

if [ -z "$INPUT" ] || [ ! -f "$INPUT" ]; then
  echo "[optimize-video] Input file not found: $INPUT" >&2
  exit 1
fi

if [ ! -x /usr/bin/avconvert ]; then
  echo "[optimize-video] /usr/bin/avconvert is required (macOS native encoder)." >&2
  exit 1
fi

case "$PRESET_KEY" in
  1080p)     AV_PRESET="Preset1920x1080" ;;
  720p)      AV_PRESET="Preset1280x720" ;;
  hevc1080p) AV_PRESET="PresetHEVC1920x1080" ;;
  *)
    echo "[optimize-video] Unsupported preset: $PRESET_KEY (use 1080p, 720p, or hevc1080p)" >&2
    exit 1
    ;;
esac

BASE_NAME="$(basename "$INPUT")"
STEM="${BASE_NAME%.*}"
SAFE_STEM="$(printf '%s' "$STEM" | tr -cs 'A-Za-z0-9._-' '_' | sed 's/^_//;s/_$//')"
[ -n "$SAFE_STEM" ] || SAFE_STEM="wallpaper"

if [ -z "$OUTPUT" ]; then
  if [ "$INSTALL_MEDIA" -eq 1 ]; then
    mkdir -p "$USER_MEDIA_DIR"
    STAMP="$(date +%s)000"
    OUTPUT="$USER_MEDIA_DIR/${STAMP}_${SAFE_STEM}_opt.mp4"
  else
    IN_DIR="$(cd "$(dirname "$INPUT")" && pwd)"
    OUTPUT="$IN_DIR/${SAFE_STEM}_${PRESET_KEY}.mp4"
  fi
fi

CMD=(/usr/bin/avconvert --source "$INPUT" --output "$OUTPUT" --preset "$AV_PRESET" --replace --progress)
[ -n "$START_SEC" ] && CMD+=(--start "$START_SEC")
[ -n "$DUR_SEC" ] && CMD+=(--duration "$DUR_SEC")

IN_BYTES="$(stat -f%z "$INPUT")"
echo "[optimize-video] Input : $INPUT ($(awk -v b="$IN_BYTES" 'BEGIN{printf "%.2f MB", b/1048576}'))"
echo "[optimize-video] Preset: $AV_PRESET -> $OUTPUT"
"${CMD[@]}"

OUT_BYTES="$(stat -f%z "$OUTPUT")"
SAVED_PCT="$(awk -v a="$IN_BYTES" -v b="$OUT_BYTES" 'BEGIN{if(a>0) printf "%.1f", (1 - b/a)*100; else print "0.0"}')"
echo "[optimize-video] Done  : $OUTPUT ($(awk -v b="$OUT_BYTES" 'BEGIN{printf "%.2f MB", b/1048576}'), saved ${SAVED_PCT}%)"
if [ "$INSTALL_MEDIA" -eq 1 ]; then
  echo "[optimize-video] Installed into themes/user_media/. Open Custom Theme Studio -> Video tab to select it!"
fi
