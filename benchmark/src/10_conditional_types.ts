// Conditional types, distributive filtering, and infer clauses.
export type UnwrapPromise<T> = T extends Promise<infer U> ? UnwrapPromise<U> : T;
export type ElementOf<T> = T extends readonly (infer E)[] ? E : never;
export type AsyncReturnType<T extends (...args: any[]) => any> = UnwrapPromise<ReturnType<T>>;
export type FirstArg<T> = T extends (first: infer A, ...rest: any[]) => any ? A : never;

export type IsNever<T> = [T] extends [never] ? true : false;
export type IsAny<T> = 0 extends 1 & T ? true : false;
export type Exact<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

export type NonFunctionKeys<T> = {
  [K in keyof T]: T[K] extends (...args: any[]) => any ? never : K;
}[keyof T];

export type FunctionKeys<T> = {
  [K in keyof T]: T[K] extends (...args: any[]) => any ? K : never;
}[keyof T];

export type DataOnly<T> = Pick<T, NonFunctionKeys<T>>;

export interface SampleModel {
  readonly code: number;
  readonly label: string;
  reset(): void;
}

export type SampleData = DataOnly<SampleModel>;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function unwrapData<T>(value: T | { readonly data: T }): T {
  if (isPlainObject(value) && "data" in value) {
    return value.data as T;
  }
  return value;
}
