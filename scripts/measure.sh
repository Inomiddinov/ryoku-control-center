#!/usr/bin/env bash
# Read-only Linux process-tree sampler. Never starts or signals Ryoku.
set -euo pipefail
exec python3 - "$@" <<'PY'
import argparse
import json
import os
from pathlib import Path
import platform
import statistics
import time

parser = argparse.ArgumentParser(description="Measure an idle Ryoku process and descendants")
parser.add_argument("pid", type=int)
parser.add_argument("seconds", type=int, default=60, nargs="?")
args = parser.parse_args()
if platform.system() != "Linux" or args.pid <= 1 or not 5 <= args.seconds <= 3600:
    parser.error("Use Linux, a valid Ryoku PID and a duration from 5 to 3600 seconds.")
root = Path("/proc") / str(args.pid)
if root.stat().st_uid != os.getuid() or os.getuid() == 0:
    parser.error("Measure your own unprivileged desktop session.")
if Path(os.readlink(root / "exe")).name != "ryoku-control-center":
    parser.error("Choose the ryoku-control-center PID, not the AppImage launcher or WebKit process.")
tickrate = os.sysconf("SC_CLK_TCK")
page = os.sysconf("SC_PAGE_SIZE")
identity = None

def snapshot():
    global identity
    seen = set()
    pending = [root]
    ticks = rss = pss = 0
    complete = True
    while pending:
        path = pending.pop()
        if path in seen:
            continue
        seen.add(path)
        try:
            stat = (path / "stat").read_text().rsplit(")", 1)[1].split()
        except (OSError, IndexError):
            if path == root:
                raise SystemExit("Ryoku exited during measurement.")
            continue
        if path == root:
            if identity is not None and identity != stat[19]:
                raise SystemExit("PID reused during measurement.")
            identity = stat[19]
        # Including waited-for child CPU accounts for most short-lived queries.
        ticks += sum(map(int, stat[11:15]))
        rss += int(stat[21]) * page
        try:
            lines = (path / "smaps_rollup").read_text().splitlines()
            pss += int(next(line for line in lines if line.startswith("Pss:")).split()[1]) * 1024
        except (OSError, StopIteration):
            complete = False
        for task in (path / "task").glob("*/children"):
            try:
                pending.extend(Path("/proc") / p for p in task.read_text().split())
            except OSError:
                continue
    return time.monotonic(), ticks, rss / 1e6, pss / 1e6 if complete else None

samples = [snapshot()]
for offset in range(1, args.seconds + 1):
    time.sleep(max(0, samples[0][0] + offset - time.monotonic()))
    samples.append(snapshot())
elapsed = samples[-1][0] - samples[0][0]
cpu = (samples[-1][1] - samples[0][1]) * 100 / tickrate / elapsed
if cpu < 0:
    raise SystemExit("CPU counters changed discontinuously. Retry with a stable process tree.")
pss = [s[3] for s in samples if s[3] is not None]
print(json.dumps({
    "kernel": platform.release(),
    "pid": args.pid,
    "elapsed_seconds": round(elapsed, 2),
    "samples": len(samples),
    "cpu_percent_of_one_core": round(cpu, 3),
    "rss_MB_mean": round(statistics.mean(s[2] for s in samples), 2),
    "rss_MB_peak_sample": round(max(s[2] for s in samples), 2),
    "pss_MB_mean": round(statistics.mean(pss), 2) if len(pss) == len(samples) else None
}, indent=2))
PY
