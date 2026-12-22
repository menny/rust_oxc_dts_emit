// Telemetry counters, gauges, histograms, and registry export types.
export type LabelMap = Readonly<Record<string, string>>;

export interface Counter {
  readonly name: string;
  inc(delta?: number, labels?: LabelMap): void;
}

export interface Gauge {
  readonly name: string;
  set(value: number, labels?: LabelMap): void;
}

export interface Histogram {
  readonly name: string;
  readonly buckets: readonly number[];
  observe(value: number, labels?: LabelMap): void;
}

export interface MetricSnapshot {
  readonly name: string;
  readonly type: "counter" | "gauge" | "histogram";
  readonly values: readonly { readonly labels: LabelMap; readonly value: number }[];
}

export class InMemoryCounter implements Counter {
  public readonly name: string;
  private total: number = 0;

  constructor(name: string) {
    this.name = name;
  }

  public inc(delta: number = 1, _labels?: LabelMap): void {
    this.total += delta;
  }

  public read(): number {
    return this.total;
  }
}

export function createDefaultBuckets(): readonly number[] {
  return [5, 10, 25, 50, 100, 250, 500, 1000, 2500];
}
