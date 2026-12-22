// Function and method overloads with strict signatures.
export interface ParseOptions {
  readonly strict?: boolean;
  readonly trim?: boolean;
}

export function parseValue(input: string, radix: 10 | 16): number;
export function parseValue(input: string, options: ParseOptions): string;
export function parseValue(input: string): string;
export function parseValue(input: string, second?: number | ParseOptions): string | number {
  if (typeof second === "number") {
    return Number.parseInt(input, second);
  }
  if (second?.trim) {
    return input.trim();
  }
  return input;
}

export class KeyValueStore {
  private readonly data: Map<string, string | number> = new Map();

  public set(key: string, value: string): this;
  public set(key: string, value: number): this;
  public set(key: string, value: string | number): this {
    this.data.set(key, value);
    return this;
  }

  public get(key: string, kind: "string"): string | undefined;
  public get(key: string, kind: "number"): number | undefined;
  public get(key: string, kind: "string" | "number"): string | number | undefined {
    const value = this.data.get(key);
    return typeof value === kind ? value : undefined;
  }
}

function normalizeKey(raw: string) {
  return raw.trim().toLowerCase();
}

export function lookupNormalized(store: KeyValueStore, key: string): string | undefined {
  return store.get(normalizeKey(key), "string");
}
