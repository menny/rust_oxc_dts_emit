// Primitive constants, aliases, and basic helper functions.
export type Identifier = string;
export type Timestamp = number;
export type Flag = boolean;
export type Nullable<T> = T | null;
export type Maybe<T> = T | null | undefined;

type InternalTag = symbol;

export const DEFAULT_TIMEOUT_MS: number = 5000;
export const SERVICE_NAME: string = "oxc-bench";
export const STRICT_MODE = true;
const internalSeed = 42;

export function formatLabel(prefix: string, id: Identifier): string {
  return `${prefix}:${id}:${internalSeed}`;
}

export function isDefined<T>(value: Maybe<T>): value is T {
  return value !== null && value !== undefined;
}

function clampRaw(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function clamp(value: number, min: number = 0, max: number = 100): number {
  return clampRaw(value, min, max);
}

/** @internal */
export function debugTag(): InternalTag {
  return Symbol("debug");
}
