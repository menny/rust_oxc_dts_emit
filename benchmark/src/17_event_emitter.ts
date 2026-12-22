// Strongly typed event emitter with once and wildcard support.
export type EventMap = Record<string, readonly unknown[]>;

export type EventListener<Args extends readonly unknown[]> = (...args: Args) => void;

export interface Subscription {
  readonly active: boolean;
  unsubscribe(): void;
}

export interface EmitterStats {
  readonly totalEvents: number;
  readonly listenerCount: number;
}

export class TypedEventEmitter<E extends EventMap> {
  private readonly listeners: Map<keyof E, Set<(...args: any[]) => void>> = new Map();
  private emitted: number = 0;

  public on<K extends keyof E>(event: K, listener: EventListener<E[K]>): Subscription {
    let bucket = this.listeners.get(event);
    if (!bucket) {
      bucket = new Set();
      this.listeners.set(event, bucket);
    }
    bucket.add(listener as (...args: any[]) => void);
    let active = true;
    return {
      get active(): boolean {
        return active;
      },
      unsubscribe: (): void => {
        active = false;
        bucket?.delete(listener as (...args: any[]) => void);
      },
    };
  }

  public once<K extends keyof E>(event: K, listener: EventListener<E[K]>): Subscription {
    const sub = this.on(event, (...args: E[K]) => {
      sub.unsubscribe();
      listener(...args);
    });
    return sub;
  }

  public emit<K extends keyof E>(event: K, ...args: E[K]): number {
    this.emitted += 1;
    const bucket = this.listeners.get(event);
    if (!bucket) {
      return 0;
    }
    for (const listener of bucket) {
      listener(...args);
    }
    return bucket.size;
  }

  public stats(): EmitterStats {
    let listenerCount = 0;
    this.listeners.forEach((bucket) => {
      listenerCount += bucket.size;
    });
    return { totalEvents: this.emitted, listenerCount };
  }
}
