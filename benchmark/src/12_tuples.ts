// Fixed tuples, labeled tuples, variadic tuples, and readonly arrays.
export type LatLng = readonly [latitude: number, longitude: number];
export type Rgba = readonly [red: number, green: number, blue: number, alpha: number];
export type Entry<K, V> = readonly [key: K, value: V];
export type NonEmptyArray<T> = readonly [T, ...T[]];
export type HeadAndTail<T extends readonly unknown[]> = T extends readonly [infer H, ...infer R]
  ? readonly [head: H, tail: R]
  : never;

export type Prepend<E, T extends readonly unknown[]> = readonly [E, ...T];
export type Append<T extends readonly unknown[], E> = readonly [...T, E];
export type Zip<A extends readonly unknown[], B extends readonly unknown[]> = A extends readonly [
  infer AH,
  ...infer AT,
]
  ? B extends readonly [infer BH, ...infer BT]
    ? readonly [readonly [AH, BH], ...Zip<AT, BT>]
    : readonly []
  : readonly [];

function clampByte(n: number) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function rgbToHex(color: Rgba): string {
  const [r, g, b] = color;
  const parts = [clampByte(r), clampByte(g), clampByte(b)].map((c) =>
    c.toString(16).padStart(2, "0"),
  );
  return `#${parts.join("")}`;
}

export function head<T>(items: NonEmptyArray<T>): T {
  return items[0];
}

export function concatTuples<A extends readonly unknown[], B extends readonly unknown[]>(
  a: A,
  b: B,
): readonly [...A, ...B] {
  return [...a, ...b];
}
