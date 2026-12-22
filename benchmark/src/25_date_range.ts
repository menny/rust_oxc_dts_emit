// Date intervals, recurrence definitions, and overlap calculations.
export type TimeUnit = "ms" | "second" | "minute" | "hour" | "day" | "week";

export interface DateRange {
  readonly start: Date;
  readonly end: Date;
}

export interface RecurrenceRule {
  readonly frequency: "daily" | "weekly" | "monthly" | "yearly";
  readonly interval: number;
  readonly until?: Date;
  readonly count?: number;
}

const unitToMs: Record<TimeUnit, number> = {
  ms: 1,
  second: 1000,
  minute: 60_000,
  hour: 3_600_000,
  day: 86_400_000,
  week: 604_800_000,
};

export function durationMs(range: DateRange): number {
  return range.end.getTime() - range.start.getTime();
}

export function rangesOverlap(a: DateRange, b: DateRange): boolean {
  return a.start.getTime() < b.end.getTime() && b.start.getTime() < a.end.getTime();
}

export function mergeRanges(a: DateRange, b: DateRange): DateRange | null {
  if (!rangesOverlap(a, b)) {
    return null;
  }
  return {
    start: new Date(Math.min(a.start.getTime(), b.start.getTime())),
    end: new Date(Math.max(a.end.getTime(), b.end.getTime())),
  };
}

export function convertDuration(amount: number, from: TimeUnit, to: TimeUnit): number {
  return (amount * unitToMs[from]) / unitToMs[to];
}
