// Finite state machine types, transitions, and runtime engine.
export type StateConfig<S extends string, E extends string> = {
  readonly [K in S]: {
    readonly on?: Partial<Record<E, S>>;
    readonly final?: boolean;
  };
};

export interface MachineDefinition<S extends string, E extends string> {
  readonly id: string;
  readonly initial: S;
  readonly states: StateConfig<S, E>;
}

export type TransitionListener<S extends string, E extends string> = (
  prev: S,
  event: E,
  next: S,
) => void;

export class StateMachine<S extends string, E extends string> {
  private current: S;
  private readonly definition: MachineDefinition<S, E>;
  private readonly listeners: Set<TransitionListener<S, E>> = new Set();

  constructor(definition: MachineDefinition<S, E>) {
    this.definition = definition;
    this.current = definition.initial;
  }

  public get state(): S {
    return this.current;
  }

  public get isFinal(): boolean {
    return Boolean(this.definition.states[this.current].final);
  }

  public send(event: E): S {
    const next = this.definition.states[this.current].on?.[event];
    if (next !== undefined && next !== this.current) {
      const prev = this.current;
      this.current = next;
      this.listeners.forEach((listener) => listener(prev, event, next));
    }
    return this.current;
  }

  public subscribe(listener: TransitionListener<S, E>): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export function createMachine<S extends string, E extends string>(
  definition: MachineDefinition<S, E>,
): StateMachine<S, E> {
  return new StateMachine(definition);
}
