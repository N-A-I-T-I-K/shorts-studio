"""Per-second motion report for an MP4, built on ffmpeg only.

For every second of the clip we report the average frame-to-frame change:

    fps=30 -> downscale -> grayscale -> tblend(difference) -> signalstats

`signalstats` YAVG on the difference frame is the mean absolute luma change
between consecutive frames, so a frozen second lands near 0 and normal motion
lands in the 4-10 range.

Output: printed table + one-line verdict + motion_report.json.
Requires Python 3.10+ and an `ffmpeg` binary on PATH. No third-party packages.
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

# "frame:0    pts:0       pts_time:0.033333"
PTS_RE = re.compile(r"pts_time:\s*([0-9.eE+-]+)")
YAVG_RE = re.compile(r"lavfi\.signalstats\.YAVG=\s*([0-9.eE+-]+)")

STATIC_THRESHOLD = 2.0
TARGET_FPS = 30
SCALE_WIDTH = 160


def _filter_chain() -> str:
    """Build the ffmpeg filter graph used for every clip."""
    return (
        f"fps={TARGET_FPS},"
        f"scale={SCALE_WIDTH}:-2:flags=bilinear,"
        "format=gray,"
        "tblend=all_mode=difference,"
        "signalstats,"
        "metadata=print:file=-"
    )


def _parse_stdout(stdout: str) -> dict[int, list[float]]:
    """Group per-frame YAVG values into whole-second buckets."""
    buckets: dict[int, list[float]] = defaultdict(list)
    current_sec: int | None = None

    for line in stdout.splitlines():
        pts_match = PTS_RE.search(line)
        if pts_match:
            try:
                current_sec = int(float(pts_match.group(1)))
            except ValueError:
                current_sec = None
            continue

        if current_sec is None:
            continue

        yavg_match = YAVG_RE.search(line)
        if yavg_match:
            try:
                buckets[current_sec].append(float(yavg_match.group(1)))
            except ValueError:
                pass
            current_sec = None

    return dict(buckets)


def analyze_motion(mp4_path: Path) -> dict:
    """Run ffmpeg once and aggregate the per-frame differences per second."""
    if shutil.which("ffmpeg") is None:
        raise RuntimeError("ffmpeg not found on PATH.")

    cmd = [
        "ffmpeg",
        "-nostdin",
        "-hide_banner",
        "-v",
        "error",
        "-i",
        str(mp4_path),
        "-an",
        "-vf",
        _filter_chain(),
        "-f",
        "null",
        "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if proc.returncode != 0:
        detail = (proc.stderr or "").strip().splitlines()
        raise RuntimeError(
            f"ffmpeg failed ({proc.returncode}): {detail[-1] if detail else 'no stderr'}"
        )

    buckets = _parse_stdout(proc.stdout)
    if not buckets:
        raise RuntimeError(
            "Could not parse any frames from ffmpeg output "
            "(empty, corrupt or still-image-only input?)."
        )

    seconds = sorted(buckets)
    first_sec, last_sec = seconds[0], seconds[-1]
    per_second: list[dict] = []
    static_seconds: list[int] = []

    for sec in seconds:
        values = buckets[sec]
        avg = round(sum(values) / len(values), 3)
        # The first and last second are partial seconds, so they are ignored
        # for the static check but still reported.
        ignored = sec <= first_sec or sec >= last_sec
        is_static = (not ignored) and (avg < STATIC_THRESHOLD)
        if is_static:
            static_seconds.append(sec)
        per_second.append(
            {
                "second": sec,
                "frames": len(values),
                "avg_change": avg,
                "static": is_static,
                "ignored": ignored,
            }
        )

    measured = [row["avg_change"] for row in per_second if not row["ignored"]]
    overall_avg = round(sum(measured) / len(measured), 3) if measured else 0.0

    if len(per_second) < 3:
        verdict = (
            f"SKIP: clip too short ({len(per_second)}s) to judge static seconds "
            f"(overall avg {overall_avg})"
        )
    elif static_seconds:
        verdict = (
            f"WARN: {len(static_seconds)} static second(s) below "
            f"{STATIC_THRESHOLD}: {static_seconds} (overall avg {overall_avg})"
        )
    else:
        verdict = (
            f"PASS: no static seconds below {STATIC_THRESHOLD} "
            f"(overall avg {overall_avg})"
        )

    return {
        "input": str(mp4_path),
        "fps": TARGET_FPS,
        "scale_width": SCALE_WIDTH,
        "threshold": STATIC_THRESHOLD,
        "duration_sec": len(per_second),
        "overall_avg": overall_avg,
        "static_seconds": static_seconds,
        "verdict": verdict,
        "per_second": per_second,
    }


def print_report(report: dict) -> None:
    """Print the per-second table followed by the one-line verdict."""
    print(f"File: {report['input']}")
    print(f"{'Sec':>4}  {'Frames':>6}  {'AvgChange':>10}  Status")
    print("-" * 36)
    for row in report["per_second"]:
        if row["static"]:
            status = "STATIC"
        elif row["ignored"]:
            status = "edge"
        else:
            status = "ok"
        print(
            f"{row['second']:>4}  {row['frames']:>6}  "
            f"{row['avg_change']:>10.3f}  {status}"
        )
    print("-" * 36)
    print(report["verdict"])


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Per-second average frame change for an MP4 (ffmpeg only)."
    )
    parser.add_argument("mp4", type=Path, help="Path to the input MP4 file")
    parser.add_argument(
        "-o",
        "--output",
        type=Path,
        default=Path("motion_report.json"),
        help="Output JSON path (default: motion_report.json)",
    )
    args = parser.parse_args(argv)

    if not args.mp4.is_file():
        print(f"Error: file not found: {args.mp4}", file=sys.stderr)
        return 1

    try:
        report = analyze_motion(args.mp4)
    except RuntimeError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    print_report(report)

    try:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(
            json.dumps(report, indent=2) + "\n", encoding="utf-8"
        )
    except OSError as exc:
        print(f"Error: could not write {args.output}: {exc}", file=sys.stderr)
        return 1

    print(f"Wrote {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
