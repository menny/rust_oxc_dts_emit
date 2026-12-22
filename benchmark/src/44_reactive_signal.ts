// Minimal reactive signals, computed values, and effect cleanup contracts.
export type CleanupFn = () => void;
export type EffectFn = () => void | CleanupFn;

export interface Signal<T> {
  get(): T;
  set(next: T): void;
  update(updater: (current: T) => T): void;
  subscribe(listener: (value: T) => void): CleanupFn;
}

export interface ReadonlySignal<T> {
  get(): T;
  subscribe(listener: (value: T) => void): CleanupFn;
}

export function createSignal<T>(initial: T): Signal<T> {
  let value = initial;
  const listeners = new Set<(v: T) => void>();

  return {
    get(): T {
      return value;
    },
    set(next: T): void {
      if (!Object.is(value, next)) {
        value = next;
        listeners.forEach((fn) => fn(value));
      }
    },
    update(updater: (current: T) => T): void {
      this.set(updater(value));
    },
    subscribe(listener: (v: T) => void): CleanupFn {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
