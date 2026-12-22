// Composable schema validation types and combinators.
export interface ValidationIssue {
  readonly path: readonly (string | number)[];
  readonly message: string;
  readonly code: string;
}

export type ValidationResult<T> =
  | { readonly success: true; readonly value: T }
  | { readonly success: false; readonly issues: readonly ValidationIssue[] };

export interface Schema<T> {
  readonly name: string;
  validate(input: unknown, path?: readonly (string | number)[]): ValidationResult<T>;
}

function fail(
  code: string,
  message: string,
  path: readonly (string | number)[],
): ValidationResult<never> {
  return { success: false, issues: [{ code, message, path }] };
}

export function stringSchema(minLength: number = 0): Schema<string> {
  return {
    name: "string",
    validate(input: unknown, path: readonly (string | number)[] = []): ValidationResult<string> {
      if (typeof input !== "string") {
        return fail("invalid_type", "Expected string", path);
      }
      if (input.length < minLength) {
        return fail("too_short", `Minimum length is ${minLength}`, path);
      }
      return { success: true, value: input };
    },
  };
}

export function numberSchema(min?: number, max?: number): Schema<number> {
  return {
    name: "number",
    validate(input: unknown, path: readonly (string | number)[] = []): ValidationResult<number> {
      if (typeof input !== "number" || Number.isNaN(input)) {
        return fail("invalid_type", "Expected number", path);
      }
      if (min !== undefined && input < min) {
        return fail("too_small", `Minimum is ${min}`, path);
      }
      if (max !== undefined && input > max) {
        return fail("too_large", `Maximum is ${max}`, path);
      }
      return { success: true, value: input };
    },
  };
}

export function arraySchema<T>(item: Schema<T>): Schema<T[]> {
  return {
    name: `array<${item.name}>`,
    validate(input: unknown, path: readonly (string | number)[] = []): ValidationResult<T[]> {
      if (!Array.isArray(input)) {
        return fail("invalid_type", "Expected array", path);
      }
      const values: T[] = [];
      const issues: ValidationIssue[] = [];
      for (let i = 0; i < input.length; i += 1) {
        const result = item.validate(input[i], [...path, i]);
        if (result.success) {
          values.push(result.value);
        } else {
          issues.push(...result.issues);
        }
      }
      return issues.length > 0 ? { success: false, issues } : { success: true, value: values };
    },
  };
}
