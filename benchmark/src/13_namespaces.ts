// Namespaces, declaration merging, and grouped type utilities.
export namespace MathUtils {
  export const PI: number = 3.141592653589793;
  export const TAU: number = 6.283185307179586;

  export interface Range {
    readonly min: number;
    readonly max: number;
  }

  export enum RoundingMode {
    Floor = "floor",
    Ceil = "ceil",
    Nearest = "nearest",
  }

  function validateRange(range: Range) {
    if (range.min > range.max) {
      throw new RangeError("min must be <= max");
    }
  }

  export function lerp(start: number, end: number, t: number): number {
    return start + (end - start) * t;
  }

  export function normalize(value: number, range: Range): number {
    validateRange(range);
    return (value - range.min) / (range.max - range.min);
  }

  export function round(value: number, mode: RoundingMode = RoundingMode.Nearest): number {
    switch (mode) {
      case RoundingMode.Floor:
        return Math.floor(value);
      case RoundingMode.Ceil:
        return Math.ceil(value);
      default:
        return Math.round(value);
    }
  }
}

export interface PointConfig {
  readonly precision: number;
}

export namespace PointConfig {
  export const DEFAULT: PointConfig = { precision: 4 };
}
