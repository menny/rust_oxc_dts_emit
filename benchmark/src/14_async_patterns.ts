// Promises, async iterables, cancellation tokens, and retry policies.
export interface CancellationToken {
  readonly cancelled: boolean;
  onCancel(listener: () => void): () => void;
}

export interface RetryPolicy {
  readonly maxAttempts: number;
  readonly baseDelayMs: number;
  readonly backoffFactor: number;
}

export type AsyncTask<T> = (token: CancellationToken) => Promise<T>;

export interface TaskOutcome<T> {
  readonly ok: boolean;
  readonly attempts: number;
  readonly value?: T;
  readonly error?: unknown;
}

export const DEFAULT_RETRY: RetryPolicy = {
  maxAttempts: 3,
  baseDelayMs: 100,
  backoffFactor: 2,
};

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export async function runWithRetry<T>(
  task: AsyncTask<T>,
  token: CancellationToken,
  policy: RetryPolicy = DEFAULT_RETRY,
): Promise<TaskOutcome<T>> {
  let attempt = 0;
  let lastError: unknown;
  while (attempt < policy.maxAttempts && !token.cancelled) {
    attempt += 1;
    try {
      const value = await task(token);
      return { ok: true, attempts: attempt, value };
    } catch (error) {
      lastError = error;
      if (attempt < policy.maxAttempts) {
        await sleep(policy.baseDelayMs * policy.backoffFactor ** (attempt - 1));
      }
    }
  }
  return { ok: false, attempts: attempt, error: lastError };
}

export async function* paginate<T>(
  fetchPage: (cursor: string | null) => Promise<{ items: T[]; nextCursor: string | null }>,
): AsyncGenerator<T, void, unknown> {
  let cursor: string | null = null;
  do {
    const page = await fetchPage(cursor);
    for (const item of page.items) {
      yield item;
    }
    cursor = page.nextCursor;
  } while (cursor !== null);
}
