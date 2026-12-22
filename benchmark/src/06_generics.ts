// Generic data structures and constrained utility functions.
export interface Pair<A, B> {
  readonly first: A;
  readonly second: B;
}

export interface Comparable<T> {
  compareTo(other: T): number;
}

export class Stack<T> {
  private readonly items: T[] = [];

  public push(item: T): void {
    this.items.push(item);
  }

  public pop(): T | undefined {
    return this.items.pop();
  }

  public peek(): T | undefined {
    return this.items.length > 0 ? this.items[this.items.length - 1] : undefined;
  }

  public get size(): number {
    return this.items.length;
  }

  public toArray(): readonly T[] {
    return [...this.items];
  }
}

function swapInternal<A, B>(first: A, second: B): Pair<B, A> {
  return { first: second, second: first };
}

export function swap<A, B>(pair: Pair<A, B>): Pair<B, A> {
  return swapInternal(pair.first, pair.second);
}

export function groupBy<T, K extends PropertyKey>(
  items: readonly T[],
  keyFn: (item: T) => K,
): Record<K, T[]> {
  const acc = {} as Record<K, T[]>;
  for (const item of items) {
    const key = keyFn(item);
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(item);
  }
  return acc;
}

export function uniqueBy<T, K>(items: readonly T[], keyFn: (item: T) => K): T[] {
  const seen = new Set<K>();
  const result: T[] = [];
  for (const item of items) {
    const key = keyFn(item);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }
  return result;
}
