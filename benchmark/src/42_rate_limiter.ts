// Token bucket rate limiter configuration and decision types.
export interface RateLimitConfig {
  readonly capacity: number;
  readonly refillPerSecond: number;
  readonly burstMultiplier?: number;
}

export interface RateLimitDecision {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly retryAfterMs: number;
}

interface BucketState {
  tokens: number;
  lastRefill: number;
}

export class TokenBucketLimiter {
  private readonly config: RateLimitConfig;
  private readonly buckets: Map<string, BucketState> = new Map();

  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  public consume(key: string, cost: number = 1, nowMs: number = Date.now()): RateLimitDecision {
    const state = this.buckets.get(key) ?? { tokens: this.config.capacity, lastRefill: nowMs };
    const elapsedSec = Math.max(0, (nowMs - state.lastRefill) / 1000);
    const refilled = Math.min(this.config.capacity, state.tokens + elapsedSec * this.config.refillPerSecond);

    if (refilled >= cost) {
      state.tokens = refilled - cost;
      state.lastRefill = nowMs;
      this.buckets.set(key, state);
      return { allowed: true, remaining: Math.floor(state.tokens), retryAfterMs: 0 };
    }

    state.tokens = refilled;
    state.lastRefill = nowMs;
    this.buckets.set(key, state);
    const deficit = cost - refilled;
    const retryAfterMs = Math.ceil((deficit / this.config.refillPerSecond) * 1000);
    return { allowed: false, remaining: 0, retryAfterMs };
  }
}
