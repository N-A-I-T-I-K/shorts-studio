#!/bin/sh
# Per-second SSIM of a render against the reference.
#
#   tools/compare.sh out/Drill-720.mp4 [ref/reference.mp4]
#
# Prints one line per second of the reference, flags anything under SSIM_MIN
# (default 0.90), and marks seconds the render does not reach as `missing`.
# The low seconds are the only ones worth re-opening; changing the good ones
# just risks them.
#
# The render is scaled to 720x1280 with nearest-neighbour first, so a 1440x2560
# upload copy scores the same as the 720 master.
#
# Exit code: 0 always. This is a report, not a gate; CI must not fail because
# one second looks weak.

set -eu

RENDER="${1:-}"
REF="${2:-ref/reference.mp4}"
MIN="${SSIM_MIN:-0.90}"

if [ -z "$RENDER" ]; then
  echo "usage: tools/compare.sh <render.mp4> [reference.mp4]" >&2
  exit 2
fi
for f in "$RENDER" "$REF"; do
  if [ ! -f "$f" ]; then
    echo "not found: $f" >&2
    exit 2
  fi
done
for bin in ffmpeg ffprobe; do
  if ! command -v "$bin" >/dev/null 2>&1; then
    echo "$bin is not on PATH" >&2
    exit 2
  fi
done

# Frame count of a video stream. Falls back to duration*30 when the container
# does not carry nb_frames.
frames_of() {
  n="$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$1" 2>/dev/null || true)"
  case "$n" in
    ''|*[!0-9]*|0)
      d="$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$1" 2>/dev/null || true)"
      awk -v d="${d:-0}" 'BEGIN { printf "%d\n", (d * 30) + 0.5 }'
      ;;
    *) printf '%s\n' "$n" ;;
  esac
}

REN_FRAMES="$(frames_of "$RENDER")"
REF_FRAMES="$(frames_of "$REF")"
if [ "$REN_FRAMES" -le 0 ] || [ "$REF_FRAMES" -le 0 ]; then
  echo "could not read a video stream from the inputs" >&2
  exit 2
fi

# Compare only the overlapping length. Without this ffmpeg freeze-pads a short
# render with its last frame and every later second scores against a still.
N="$REN_FRAMES"
if [ "$REF_FRAMES" -lt "$N" ]; then N="$REF_FRAMES"; fi
REF_SECONDS=$(( (REF_FRAMES + 29) / 30 ))

# ffmpeg is handed the stats path inside the filter graph, so it must be a path
# the ffmpeg binary itself can open: a bare filename in the working directory
# works on both Linux CI and Windows shells (an absolute /tmp path does not).
STATS=".ssim-$$.log"
trap 'rm -f "$STATS"' EXIT INT TERM

ffmpeg -nostdin -hide_banner -loglevel error \
  -i "$RENDER" -i "$REF" \
  -lavfi "[0:v]scale=720:1280:flags=neighbor,fps=30,trim=end_frame=$N,setpts=PTS-STARTPTS[a];[1:v]fps=30,trim=end_frame=$N,setpts=PTS-STARTPTS[b];[a][b]ssim=stats_file=$STATS" \
  -f null - >/dev/null 2>&1 || {
    echo "ffmpeg could not compare $RENDER with $REF" >&2
    exit 2
  }

# stats lines look like:
#   n:1 Y:0.981 U:0.992 V:0.993 All:0.984 (12.34)
sed -nE 's/^n:([0-9]+).*All:([0-9.]+).*/\1 \2/p' "$STATS" |
  awk -v min="$MIN" -v secs="$REF_SECONDS" '
    {
      s = int(($1 - 1) / 30)
      sum[s] += $2
      cnt[s]++
      total += $2
      frames++
    }
    END {
      if (!frames) { print "no frames compared"; exit 0 }
      low = 0
      worst = 1
      worstAt = 0
      for (k = 0; k < secs; k++) {
        if (!cnt[k]) { printf "t=%2ds ssim= n/a   <-- missing\n", k; low++; continue }
        v = sum[k] / cnt[k]
        if (v < worst) { worst = v; worstAt = k }
        if (v < min) {
          printf "t=%2ds ssim=%.3f  <-- low\n", k, v
          low++
        } else {
          printf "t=%2ds ssim=%.3f\n", k, v
        }
      }
      printf "mean %.3f over %d frames | worst t=%ds %.3f | %d of %d seconds under %.2f\n", \
        total / frames, frames, worstAt, worst, low, secs, min
    }
  '
