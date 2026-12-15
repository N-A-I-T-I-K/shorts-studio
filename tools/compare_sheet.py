"""Compare a render against a reference clip: per-second SSIM plus visual sheets.

Two inputs: a render and a reference. The tool

1. prints per-second SSIM (ffmpeg `ssim` filter, both sides normalised to the
   same 30 fps canvas sized to the reference's orientation),
2. writes one diff image per second whose SSIM is below 0.9,
3. writes one side-by-side sheet (reference | render | diff) every 2 seconds
   into `out_compare/`.

Everything is ffmpeg + Python standard library, no third-party packages.
"""

from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

FPS = 30
PANEL_W = 640
PANEL_H = 360
LOW_SSIM = 0.9
SHEET_EVERY_SEC = 2

DURATION_RE = re.compile(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)")
# "n:1 Y:0.99 U:0.99 V:0.99 All:0.990000 (16.99)"
SSIM_LINE_RE = re.compile(r"n:\s*(\d+).*?All:\s*([0-9.]+)")

FONT_CANDIDATES = [
    "C:/Windows/Fonts/arialbd.ttf",
    "C:/Windows/Fonts/arial.ttf",
    "C:/Windows/Fonts/segoeuib.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
]

# Amplify the raw |a-b| difference so small mismatches are visible in the PNGs.
_AMPLIFY = "lutrgb=r='val*4':g='val*4':b='val*4'"

_FFMPEG: str | None = None
_LABELS_OK = True


def ffmpeg() -> str:
    """Resolve the ffmpeg binary once."""
    global _FFMPEG
    if _FFMPEG is None:
        found = shutil.which("ffmpeg")
        if not found:
            raise RuntimeError("ffmpeg not found on PATH.")
        _FFMPEG = found
    return _FFMPEG


def run(args: list[str], check: bool = True) -> subprocess.CompletedProcess:
    """Run a command, capturing text output."""
    proc = subprocess.run(
        args, capture_output=True, text=True, check=False, encoding="utf-8",
        errors="replace",
    )
    if check and proc.returncode != 0:
        tail = (proc.stderr or proc.stdout or "").strip().splitlines()
        raise RuntimeError(
            f"{Path(args[0]).name} failed ({proc.returncode}): "
            f"{tail[-1] if tail else 'no output'}"
        )
    return proc


def probe_duration(path: Path) -> float:
    """Read the container duration from `ffmpeg -i` (ffprobe not required)."""
    proc = run([ffmpeg(), "-nostdin", "-hide_banner", "-i", str(path)],
               check=False)
    matches = DURATION_RE.findall(proc.stderr or "")
    if not matches:
        raise RuntimeError(f"could not read duration of {path}")
    hours, minutes, seconds = matches[-1]
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds)


def probe_size(path: Path) -> tuple[int, int] | None:
    """Read the first video stream size from `ffmpeg -i`."""
    proc = run([ffmpeg(), "-nostdin", "-hide_banner", "-i", str(path)],
               check=False)
    for line in (proc.stderr or "").splitlines():
        if "Video:" not in line:
            continue
        match = re.search(r"(\d{2,5})x(\d{2,5})", line)
        if match:
            return int(match.group(1)), int(match.group(2))
    return None


def set_panel_size(reference: Path) -> None:
    """Pick a panel canvas that matches the source orientation (portrait-aware)."""
    global PANEL_W, PANEL_H
    size = probe_size(reference)
    if size is None:
        return
    width, height = size
    if height >= width:  # vertical video: constrain the height
        PANEL_H = 640
        PANEL_W = max(180, round(640 * width / height / 2) * 2)
    else:  # horizontal video: constrain the width
        PANEL_W = 640
        PANEL_H = max(180, round(640 * height / width / 2) * 2)


def _normalise(index: int, label: str, out: str) -> str:
    """Filter chain that puts input `index` on a common canvas, ending in `out`."""
    return (
        f"[{index}:v]fps={FPS},"
        f"scale={PANEL_W}:{PANEL_H}:force_original_aspect_ratio=decrease,"
        f"pad={PANEL_W}:{PANEL_H}:(ow-iw)/2:(oh-ih)/2:color=black,"
        "setsar=1,format=rgb24,"
        f"setpts=PTS-STARTPTS{label}[{out}]"
    )


def _font_path() -> str | None:
    """Return an ffmpeg-escaped font path, or None when no font is usable."""
    for candidate in FONT_CANDIDATES:
        if Path(candidate).is_file():
            escaped = candidate.replace("\\", "/").replace(":", "\\:")
            return f"'{escaped}'"
    return None


def _drawtext(text: str) -> str:
    """Small upper-left caption with a readable shadow."""
    font = _font_path()
    if font is None:
        return ""
    safe = text.replace("'", "").replace(":", "\\:")
    return (
        f",drawtext=fontfile={font}:text='{safe}':x=14:y=14:"
        "fontsize=22:fontcolor=white:borderw=2:bordercolor=black@0.85"
    )


def per_second_ssim(
    reference: Path, render: Path, limit: float
) -> dict[int, list[float]]:
    """Run one ssim pass and bucket the per-frame scores by whole second."""
    graph = (
        f"{_normalise(0, '', 'ref')};"
        f"{_normalise(1, '', 'ren')};"
        "[ref][ren]ssim=stats_file=-[scored]"
    )
    proc = run([
        ffmpeg(), "-nostdin", "-hide_banner", "-v", "error",
        "-i", str(reference), "-i", str(render),
        "-filter_complex", graph, "-map", "[scored]",
        # Without this, filtersync repeats the shorter input's last frame
        # for the rest of the longer clip and invents low scores.
        "-t", f"{limit:.3f}",
        "-an", "-f", "null", "-",
    ])

    buckets: dict[int, list[float]] = defaultdict(list)
    for line in proc.stdout.splitlines():
        match = SSIM_LINE_RE.search(line)
        if not match:
            continue
        frame_no = int(match.group(1))
        try:
            score = float(match.group(2))
        except ValueError:
            continue
        buckets[max(frame_no - 1, 0) // FPS].append(score)

    if not buckets:
        raise RuntimeError("ffmpeg produced no SSIM scores (unreadable input?)")

    # A cut on a second boundary can leave one stray frame in a trailing
    # bucket; it is a repeated last frame, not real content.
    last = max(buckets)
    if len(buckets) > 1 and len(buckets[last]) < FPS // 2:
        del buckets[last]

    return dict(buckets)


def _grab_sheet(
    reference: Path,
    render: Path,
    moment: float,
    dest: Path,
) -> None:
    """Write reference | render | diff at `moment`, with a label fallback."""
    global _LABELS_OK

    def build(with_labels: bool) -> str:
        ref_label = _drawtext("REFERENCE") if with_labels else ""
        ren_label = _drawtext("RENDER") if with_labels else ""
        diff_label = (
            _drawtext(f"DIFF  t={moment:.1f}s") if with_labels else ""
        )
        # Each pad may only feed one filter, so both panels are split:
        # one copy for the stack, one for the difference blend.
        return (
            f"{_normalise(0, ref_label, 'a0')};"
            f"{_normalise(1, ren_label, 'b0')};"
            "[a0]split=2[a][ad];"
            "[b0]split=2[b][bd];"
            "[ad][bd]blend=all_mode=difference,format=rgb24,"
            f"{_AMPLIFY}{diff_label}[d];"
            "[a][b][d]hstack=inputs=3[out]"
        )

    cmd = [
        ffmpeg(), "-nostdin", "-hide_banner", "-v", "error", "-y",
        "-ss", f"{moment:.3f}", "-i", str(reference),
        "-ss", f"{moment:.3f}", "-i", str(render),
    ]
    labels = _LABELS_OK
    try:
        run(cmd + ["-filter_complex", build(labels),
                   "-map", "[out]", "-frames:v", "1", str(dest)])
    except RuntimeError:
        if not labels:
            raise
        _LABELS_OK = False
        run(cmd + ["-filter_complex", build(False),
                   "-map", "[out]", "-frames:v", "1", str(dest)])


def _grab_diff(
    reference: Path, render: Path, moment: float, dest: Path
) -> None:
    """Write a single amplified difference frame at `moment`."""
    graph = (
        f"{_normalise(0, '', 'a')};"
        f"{_normalise(1, '', 'b')};"
        "[a][b]blend=all_mode=difference,format=rgb24,"
        f"{_AMPLIFY}[out]"
    )
    run([
        ffmpeg(), "-nostdin", "-hide_banner", "-v", "error", "-y",
        "-ss", f"{moment:.3f}", "-i", str(reference),
        "-ss", f"{moment:.3f}", "-i", str(render),
        "-filter_complex", graph, "-map", "[out]",
        "-frames:v", "1", str(dest),
    ])


def _whole_seconds(limit: float) -> float:
    """Drop the trailing partial second so it cannot skew the scoring."""
    if limit < 1.0:
        return limit
    return float(int(limit))


def compare(
    reference: Path, render: Path, out_dir: Path, limit: float
) -> tuple[dict[int, float], list[int]]:
    """Score the clip, then write the per-second and 2-second artefacts."""
    set_panel_size(reference)
    buckets = per_second_ssim(reference, render, limit)

    per_second: dict[int, float] = {}
    worst: dict[int, float] = {}
    for sec in sorted(buckets):
        scores = buckets[sec]
        per_second[sec] = round(sum(scores) / len(scores), 4)
        worst[sec] = round(min(scores), 4)

    print(f"{'Sec':>4}  {'SSIM':>7}  {'Worst':>7}  Status")
    print("-" * 34)
    low: list[int] = []
    for sec in sorted(per_second):
        is_low = per_second[sec] < LOW_SSIM
        if is_low:
            low.append(sec)
        print(
            f"{sec:>4}  {per_second[sec]:>7.4f}  {worst[sec]:>7.4f}  "
            f"{'LOW' if is_low else 'ok'}"
        )
    print("-" * 34)

    out_dir.mkdir(parents=True, exist_ok=True)

    for sec in low:
        _grab_diff(reference, render, sec + 0.5, out_dir / f"diff_sec_{sec:03d}.png")

    start = min(per_second)
    end = max(per_second) + 1
    sheets = 0
    while start < end:
        moment = min(start + 1.0, end - 0.05)
        dest = out_dir / (
            f"sheet_{start:02d}_{min(start + SHEET_EVERY_SEC, end):02d}s.png"
        )
        _grab_sheet(reference, render, moment, dest)
        sheets += 1
        start += SHEET_EVERY_SEC
    total = len(per_second)
    print(
        f"{total - len(low)}/{total} seconds >= {LOW_SSIM:.2f}, "
        f"{len(low)} low ss={low if low else '-'}"
    )
    print(f"{len(low)} diff image(s) + {sheets} sheet(s) -> {out_dir}")
    return per_second, low


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Per-second SSIM between a render and a reference clip."
    )
    parser.add_argument("render", type=Path, help="Rendered clip (MP4)")
    parser.add_argument("reference", type=Path, help="Reference clip (MP4)")
    parser.add_argument(
        "-o", "--out", type=Path, default=Path("out_compare"),
        help="Output folder (default: out_compare)",
    )
    args = parser.parse_args(argv)

    for path in (args.render, args.reference):
        if not path.is_file():
            print(f"Error: file not found: {path}", file=sys.stderr)
            return 1

    try:
        ref_dur = probe_duration(args.reference)
        ren_dur = probe_duration(args.render)
        if abs(ref_dur - ren_dur) > 0.5:
            print(
                f"Note: durations differ (reference {ref_dur:.2f}s, "
                f"render {ren_dur:.2f}s); comparing the overlap.",
                file=sys.stderr,
            )
        compare(
            args.reference,
            args.render,
            args.out,
            _whole_seconds(min(ref_dur, ren_dur)),
        )
    except RuntimeError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
