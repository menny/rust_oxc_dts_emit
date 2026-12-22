// Type predicates, assertion functions, and branded primitive constructors.
declare const brandSymbol: unique symbol;

export type Brand<T, Name extends string> = T & { readonly [brandSymbol]: Name };
export type EmailAddress = Brand<string, "EmailAddress">;
export type PositiveInt = Brand<number, "PositiveInt">;
export type NonEmptyString = Brand<string, "NonEmptyString">;

export function isNonEmptyString(value: unknown): value is NonEmptyString {
  return typeof value === "string" && value.trim().length > 0;
}

export function isEmail(value: unknown): value is EmailAddress {
  return typeof value === "string" && value.includes("@") && value.includes(".");
}

export function isPositiveInt(value: unknown): value is PositiveInt {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export function assertCondition(
  condition: unknown,
  message: string = "Assertion failed",
): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

export function assertEmail(value: unknown): asserts value is EmailAddress {
  if (!isEmail(value)) {
    throw new TypeError(`Invalid email address: ${String(value)}`);
  }
}

function asPositive(value: number) {
  if (!isPositiveInt(value)) {
    throw new RangeError("Expected positive integer");
  }
  return value;
}

export function parsePositiveInt(raw: string): PositiveInt {
  return asPositive(Number.parseInt(raw, 10));
}
