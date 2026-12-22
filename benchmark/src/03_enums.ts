// Numeric, string, heterogeneous, and const enums.
export enum HttpStatus {
  Ok = 200,
  Created = 201,
  NoContent = 204,
  BadRequest = 400,
  Unauthorized = 401,
  Forbidden = 403,
  NotFound = 404,
  Conflict = 409,
  InternalServerError = 500,
  ServiceUnavailable = 503,
}

export enum LogLevel {
  Trace = "trace",
  Debug = "debug",
  Info = "info",
  Warn = "warn",
  Error = "error",
  Fatal = "fatal",
}

export const enum BitPermission {
  None = 0,
  Read = 1,
  Write = 2,
  Execute = 4,
  Admin = 7,
}

enum InternalPhase {
  Idle,
  Running,
  Stopped,
}

export function isRetryableStatus(status: HttpStatus): boolean {
  return status === HttpStatus.ServiceUnavailable || status >= 500;
}

export function parseLogLevel(raw: string): LogLevel {
  switch (raw.toLowerCase()) {
    case "trace":
      return LogLevel.Trace;
    case "debug":
      return LogLevel.Debug;
    case "warn":
      return LogLevel.Warn;
    case "error":
      return LogLevel.Error;
    case "fatal":
      return LogLevel.Fatal;
    default:
      return LogLevel.Info;
  }
}

export function hasPermission(mask: number, required: BitPermission): boolean {
  return (mask & required) === required;
}

/** @internal */
export function currentPhaseName(): string {
  return String(InternalPhase.Idle);
}
