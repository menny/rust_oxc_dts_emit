// Dependency injection tokens, providers, and lightweight container.
export interface InjectionToken<T> {
  readonly key: symbol;
  readonly description: string;
  readonly _type?: T;
}

export type Lifecycle = "singleton" | "transient" | "scoped";

export interface FactoryProvider<T> {
  readonly token: InjectionToken<T>;
  readonly lifecycle: Lifecycle;
  readonly useFactory: (resolver: Resolver) => T;
}

export interface ValueProvider<T> {
  readonly token: InjectionToken<T>;
  readonly useValue: T;
}

export type Provider<T = unknown> = FactoryProvider<T> | ValueProvider<T>;

export interface Resolver {
  resolve<T>(token: InjectionToken<T>): T;
}

export function createToken<T>(description: string): InjectionToken<T> {
  return { key: Symbol(description), description };
}

export class Container implements Resolver {
  private readonly providers: Map<symbol, Provider> = new Map();
  private readonly singletons: Map<symbol, unknown> = new Map();

  public register<T>(provider: Provider<T>): void {
    this.providers.set(provider.token.key, provider as Provider);
  }

  public resolve<T>(token: InjectionToken<T>): T {
    const provider = this.providers.get(token.key);
    if (!provider) {
      throw new Error(`No provider for ${token.description}`);
    }
    if ("useValue" in provider) {
      return provider.useValue as T;
    }
    if (provider.lifecycle === "singleton" && this.singletons.has(token.key)) {
      return this.singletons.get(token.key) as T;
    }
    const instance = provider.useFactory(this) as T;
    if (provider.lifecycle === "singleton") {
      this.singletons.set(token.key, instance);
    }
    return instance;
  }
}
