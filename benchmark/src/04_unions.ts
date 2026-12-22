// Discriminated unions and exhaustive narrowing helpers.
export interface SuccessResult<T> {
  readonly kind: "ok";
  readonly value: T;
}

export interface ErrorResult<E> {
  readonly kind: "err";
  readonly error: E;
}

export type Result<T, E = Error> = SuccessResult<T> | ErrorResult<E>;

export type Shape =
  | { readonly shape: "circle"; readonly radius: number }
  | { readonly shape: "rectangle"; readonly width: number; readonly height: number }
  | { readonly shape: "triangle"; readonly base: number; readonly height: number }
  | { readonly shape: "polygon"; readonly vertices: readonly [number, number][] };

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonArray;
export interface JsonObject {
  [key: string]: JsonValue;
}
export type JsonArray = JsonValue[];

function assertNever(value: never): never {
  throw new Error(`Unexpected variant: ${String(value)}`);
}

export function ok<T>(value: T): SuccessResult<T> {
  return { kind: "ok", value };
}

export function err<E>(error: E): ErrorResult<E> {
  return { kind: "err", error };
}

export function mapResult<T, U, E>(result: Result<T, E>, fn: (value: T) => U): Result<U, E> {
  return result.kind === "ok" ? ok(fn(result.value)) : result;
}

export function computeArea(shape: Shape): number {
  switch (shape.shape) {
    case "circle":
      return Math.PI * shape.radius * shape.radius;
    case "rectangle":
      return shape.width * shape.height;
    case "triangle":
      return 0.5 * shape.base * shape.height;
    case "polygon":
      return shape.vertices.length;
    default:
      return assertNever(shape);
  }
}
