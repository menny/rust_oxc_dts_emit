// Structured logging interfaces, sinks, and child logger scopes.
export type Severity = "trace" | "debug" | "info" | "warn" | "error";

export interface LogRecord {
  readonly timestamp: string;
  readonly severity: Severity;
  readonly message: string;
  readonly fields: Readonly<Record<string, unknown>>;
}

export interface LogSink {
  write(record: LogRecord): void;
  flush?(): Promise<void>;
}

export interface Logger {
  debug(message: string, fields?: Record<string, unknown>): void;
  info(message: string, fields?: Record<string, unknown>): void;
  warn(message: string, fields?: Record<string, unknown>): void;
  error(message: string, fields?: Record<string, unknown>): void;
  child(context: Record<string, unknown>): Logger;
}

class StructuredLogger implements Logger {
  private readonly sink: LogSink;
  private readonly context: Record<string, unknown>;

  constructor(sink: LogSink, context: Record<string, unknown> = {}) {
    this.sink = sink;
    this.context = context;
  }

  private emit(severity: Severity, message: string, fields?: Record<string, unknown>): void {
    this.sink.write({
      timestamp: new Date().toISOString(),
      severity,
      message,
      fields: fields ? { ...this.context, ...fields } : { ...this.context },
    });
  }

  public debug(message: string, fields?: Record<string, unknown>): void {
    this.emit("debug", message, fields);
  }

  public info(message: string, fields?: Record<string, unknown>): void {
    this.emit("info", message, fields);
  }

  public warn(message: string, fields?: Record<string, unknown>): void {
    this.emit("warn", message, fields);
  }

  public error(message: string, fields?: Record<string, unknown>): void {
    this.emit("error", message, fields);
  }

  public child(context: Record<string, unknown>): Logger {
    return new StructuredLogger(this.sink, { ...this.context, ...context });
  }
}

export function createLogger(sink: LogSink, baseContext: Record<string, unknown> = {}): Logger {
  return new StructuredLogger(sink, baseContext);
}
