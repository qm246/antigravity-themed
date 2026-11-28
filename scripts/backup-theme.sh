#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
CLI_BIN="$REPO_ROOT/target/release/agy-theme"

usage() {
    cat <<EOF
Usage:
  bash scripts/backup-theme.sh backup [output_dir]
  bash scripts/backup-theme.sh restore <archive.tar.gz>

Examples:
  bash scripts/backup-theme.sh backup ~/Downloads
  bash scripts/backup-theme.sh restore ~/Downloads/agy-theme-backup-20261128-140000.tar.gz
EOF
}

cmd="${1:-}"
case "$cmd" in
    backup)
        OUT_DIR="${2:-$HOME/Downloads}"
        mkdir -p "$OUT_DIR"
        STAMP="$(date +%Y%m%d-%H%M%S)"
        ARCHIVE="$OUT_DIR/agy-theme-backup-$STAMP.tar.gz"
        ITEMS=()
        [ -f "$REPO_ROOT/theme_config.json" ] && ITEMS+=("theme_config.json")
        [ -f "$REPO_ROOT/themes/themes.json" ] && ITEMS+=("themes/themes.json")
        [ -d "$REPO_ROOT/themes/user_media" ] && ITEMS+=("themes/user_media")
        if [ "${#ITEMS[@]}" -eq 0 ]; then
            echo "[backup] Nothing to back up in $REPO_ROOT." >&2
            exit 1
        fi
        tar -czf "$ARCHIVE" -C "$REPO_ROOT" "${ITEMS[@]}"
        SIZE="$(du -h "$ARCHIVE" | awk '{print $1}')"
        echo "[backup] Created: $ARCHIVE ($SIZE)"
        tar -tzf "$ARCHIVE" | sed 's/^/  - /'
        ;;
    restore)
        ARCHIVE="${2:-}"
        if [ -z "$ARCHIVE" ] || [ ! -f "$ARCHIVE" ]; then
            echo "[restore] Error: archive not found: ${ARCHIVE:-<missing>}" >&2
            usage >&2
            exit 1
        fi
        # Security check: reject absolute paths, parent traversal, or unexpected files outside allowlist
        while IFS= read -r entry; do
            clean="${entry#./}"
            if [[ "$entry" == /* ]] || [[ "$clean" == *..* ]]; then
                echo "[restore] Blocked unsafe archive entry: $entry" >&2
                exit 1
            fi
            if [[ "$clean" != "theme_config.json" ]] \
                && [[ "$clean" != "themes/themes.json" ]] \
                && [[ "$clean" != "themes/user_media" ]] \
                && [[ "$clean" != "themes/user_media/" ]] \
                && [[ "$clean" != themes/user_media/* ]]; then
                echo "[restore] Blocked unexpected archive entry: $entry" >&2
                exit 1
            fi
        done < <(tar -tzf "$ARCHIVE")

        tar -xzf "$ARCHIVE" -C "$REPO_ROOT"
        echo "[restore] Restored theme_config.json & user_media into $REPO_ROOT"
        if [ -x "$CLI_BIN" ]; then
            "$CLI_BIN" --root "$REPO_ROOT" build
            echo "[restore] Rebuilt payload (running daemon will hot-reload Antigravity)."
        fi
        ;;
    *)
        usage >&2
        exit 2
        ;;
esac
