// Type-only imports, re-exports, and combined facade declarations.
import type { Point2D, Point3D } from "./02_geometry";
import type { Result } from "./04_unions";
import type { HttpRequest, HttpResponse } from "./16_http_client";

export type { Point2D, Point3D, Result, HttpRequest, HttpResponse };

export interface BenchmarkManifest {
  readonly id: string;
  readonly sampleCount: number;
  readonly createdAt: string;
}

export type BenchmarkEntry<T> = {
  readonly name: string;
  readonly result: Result<T, string>;
  readonly durationMs: number;
};

export interface SummaryReport {
  readonly manifest: BenchmarkManifest;
  readonly minMs: number;
  readonly maxMs: number;
  readonly meanMs: number;
}

export function createSummary(
  manifest: BenchmarkManifest,
  durationsMs: readonly number[],
): SummaryReport {
  if (durationsMs.length === 0) {
    return { manifest, minMs: 0, maxMs: 0, meanMs: 0 };
  }
  const minMs = Math.min(...durationsMs);
  const maxMs = Math.max(...durationsMs);
  const meanMs = durationsMs.reduce((acc, v) => acc + v, 0) / durationsMs.length;
  return { manifest, minMs, maxMs, meanMs };
}
