#!/usr/bin/env python3
"""Benchmark d.ts emission with oxc_dts_emit across 1, 5, 15, and 50 files."""

from __future__ import annotations

import argparse
import shutil
import statistics
import subprocess
import sys
import tempfile
import time
from pathlib import Path

FILE_COUNTS = (1, 5, 15, 50)
ITERATIONS = 20


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Benchmark d.ts emission with oxc_dts_emit."
    )
    parser.add_argument(
        "--binary",
        type=Path,
        default=None,
        help="Path to an already-built oxc_dts_emit binary (skips the Bazel build).",
    )
    parser.add_argument(
        "--format",
        choices=("text", "markdown"),
        default="text",
        help="Output format for the results table.",
    )
    return parser.parse_args()


def find_bazel() -> str:
    for candidate in ("bazelisk", "bazel"):
        path = shutil.which(candidate)
        if path:
            return path
    raise RuntimeError("Neither 'bazelisk' nor 'bazel' was found in PATH.")


def build_binary(repo_root: Path) -> Path:
    bazel = find_bazel()
    cmd = [bazel, "build", "--config", "opt", "//:oxc_dts_emit"]
    print(f"Building binary: {' '.join(cmd)}", flush=True)
    subprocess.run(cmd, cwd=repo_root, check=True)

    exe_name = "oxc_dts_emit.exe" if sys.platform == "win32" else "oxc_dts_emit"
    binary = repo_root / "bazel-bin" / exe_name
    if not binary.exists():
        info = subprocess.run(
            [bazel, "info", "bazel-bin"],
            cwd=repo_root,
            check=True,
            capture_output=True,
            text=True,
        )
        binary = Path(info.stdout.strip()) / exe_name
    if not binary.exists():
        raise FileNotFoundError(f"Built binary not found at {binary}")
    return binary


def run_benchmark(
    binary: Path,
    source_files: list[Path],
    output_dir: Path,
    iterations: int,
) -> tuple[float, float, float]:
    args = [
        str(binary),
        *[
            f"{src}:{output_dir / src.with_suffix('.d.ts').name}"
            for src in source_files
        ],
    ]
    durations_ms: list[float] = []

    for _ in range(iterations):
        start = time.perf_counter()
        result = subprocess.run(
            args,
            capture_output=True,
            text=True,
        )
        elapsed_ms = (time.perf_counter() - start) * 1000.0
        if result.returncode != 0:
            raise RuntimeError(
                f"oxc_dts_emit failed for {len(source_files)} file(s):\n"
                f"stdout: {result.stdout}\nstderr: {result.stderr}"
            )
        durations_ms.append(elapsed_ms)

    for src in source_files:
        out_file = output_dir / src.with_suffix(".d.ts").name
        if not out_file.exists():
            raise FileNotFoundError(f"Expected output file missing: {out_file}")

    return min(durations_ms), max(durations_ms), statistics.mean(durations_ms)


def main() -> int:
    args = parse_args()
    bench_dir = Path(__file__).resolve().parent
    repo_root = bench_dir.parent
    src_dir = bench_dir / "src"

    ts_files = sorted(src_dir.glob("*.ts"))
    required = max(FILE_COUNTS)
    if len(ts_files) < required:
        raise RuntimeError(
            f"Expected at least {required} TypeScript files in {src_dir}, "
            f"found {len(ts_files)}."
        )

    if args.binary is not None:
        binary = args.binary.resolve()
        if not binary.exists():
            raise FileNotFoundError(f"Binary not found at {binary}")
    else:
        binary = build_binary(repo_root)

    results: list[tuple[int, float, float, float]] = []
    with tempfile.TemporaryDirectory(prefix="oxc_dts_emit_bench_") as tmp_dir:
        base_out = Path(tmp_dir)
        for count in FILE_COUNTS:
            selected = ts_files[:count]
            out_dir = base_out / f"n_{count}"
            out_dir.mkdir(parents=True, exist_ok=True)
            min_ms, max_ms, mean_ms = run_benchmark(binary, selected, out_dir, ITERATIONS)
            results.append((count, min_ms, max_ms, mean_ms))

    if args.format == "markdown":
        print("| Files | Min (ms) | Max (ms) | Mean (ms) |")
        print("| ---: | ---: | ---: | ---: |")
        for count, min_ms, max_ms, mean_ms in results:
            print(f"| {count} | {min_ms:.3f} | {max_ms:.3f} | {mean_ms:.3f} |")
    else:
        print(f"Running {ITERATIONS} iterations per benchmark using {binary}\n")
        print(f"{'Files':>7} | {'Min (ms)':>10} | {'Max (ms)':>10} | {'Mean (ms)':>10}")
        print(f"{'-' * 7}-+-{'-' * 10}-+-{'-' * 10}-+-{'-' * 10}")
        for count, min_ms, max_ms, mean_ms in results:
            print(f"{count:>7} | {min_ms:>10.3f} | {max_ms:>10.3f} | {mean_ms:>10.3f}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
