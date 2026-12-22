// Background job definitions, priorities, and worker contracts.
export enum JobState {
  Pending = "pending",
  Active = "active",
  Completed = "completed",
  Failed = "failed",
  Delayed = "delayed",
}

export enum JobPriority {
  Low = 1,
  Normal = 5,
  High = 10,
  Critical = 20,
}

export interface Job<TPayload = unknown> {
  readonly id: string;
  readonly name: string;
  readonly payload: TPayload;
  readonly priority: JobPriority;
  readonly state: JobState;
  readonly attempts: number;
  readonly maxAttempts: number;
}

export type JobHandler<TPayload, TResult = void> = (job: Job<TPayload>) => Promise<TResult>;

export interface EnqueueOptions {
  readonly priority?: JobPriority;
  readonly delayMs?: number;
  readonly maxAttempts?: number;
  readonly deduplicationKey?: string;
}

export function createJob<TPayload>(
  id: string,
  name: string,
  payload: TPayload,
  options: EnqueueOptions = {},
): Job<TPayload> {
  return {
    id,
    name,
    payload,
    priority: options.priority ?? JobPriority.Normal,
    state: options.delayMs && options.delayMs > 0 ? JobState.Delayed : JobState.Pending,
    attempts: 0,
    maxAttempts: options.maxAttempts ?? 3,
  };
}
