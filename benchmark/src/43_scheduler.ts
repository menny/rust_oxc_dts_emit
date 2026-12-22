// Cron expression AST, task registration, and scheduler interface.
export type CronField =
  | { readonly kind: "any" }
  | { readonly kind: "value"; readonly value: number }
  | { readonly kind: "range"; readonly start: number; readonly end: number }
  | { readonly kind: "step"; readonly step: number };

export interface CronSchedule {
  readonly minute: CronField;
  readonly hour: CronField;
  readonly dayOfMonth: CronField;
  readonly month: CronField;
  readonly dayOfWeek: CronField;
}

export interface ScheduledTask {
  readonly id: string;
  readonly schedule: CronSchedule;
  readonly timezone: string;
  readonly handler: () => Promise<void>;
}

export interface SchedulerHandle {
  start(): void;
  stop(): Promise<void>;
  listTasks(): readonly string[];
}

export function everyMinuteSchedule(): CronSchedule {
  return {
    minute: { kind: "any" },
    hour: { kind: "any" },
    dayOfMonth: { kind: "any" },
    month: { kind: "any" },
    dayOfWeek: { kind: "any" },
  };
}
