// Generic form controller state, field metadata, and submit lifecycle.
export interface FieldState<T> {
  readonly value: T;
  readonly touched: boolean;
  readonly dirty: boolean;
  readonly error: string | null;
}

export type FormFields<T extends Record<string, unknown>> = {
  readonly [K in keyof T]: FieldState<T[K]>;
};

export interface FormState<T extends Record<string, unknown>> {
  readonly fields: FormFields<T>;
  readonly submitting: boolean;
  readonly submitCount: number;
  readonly valid: boolean;
}

export type FieldValidator<T> = (value: T) => string | null;

export function createFieldState<T>(value: T): FieldState<T> {
  return { value, touched: false, dirty: false, error: null };
}

export function isFormValid<T extends Record<string, unknown>>(state: FormState<T>): boolean {
  return Object.values(state.fields).every((field) => field.error === null);
}
