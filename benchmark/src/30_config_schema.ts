// Application configuration tree with environment overrides.
export type Environment = "development" | "staging" | "production";

export interface DatabaseConfig {
  readonly host: string;
  readonly port: number;
  readonly database: string;
  readonly ssl: boolean;
  readonly poolSize: number;
}

export interface ServerConfig {
  readonly host: string;
  readonly port: number;
  readonly corsOrigins: readonly string[];
  readonly maxBodyBytes: number;
}

export interface AppConfig {
  readonly env: Environment;
  readonly serviceName: string;
  readonly database: DatabaseConfig;
  readonly server: ServerConfig;
}

export const DEFAULT_SERVER_CONFIG: ServerConfig = {
  host: "0.0.0.0",
  port: 8080,
  corsOrigins: ["*"],
  maxBodyBytes: 1_048_576,
};

export const DEFAULT_DB_CONFIG: DatabaseConfig = {
  host: "localhost",
  port: 5432,
  database: "app",
  ssl: false,
  poolSize: 10,
};

export function createConfig(env: Environment, overrides: Partial<AppConfig> = {}): AppConfig {
  return {
    env,
    serviceName: overrides.serviceName ?? "service",
    database: overrides.database ?? DEFAULT_DB_CONFIG,
    server: overrides.server ?? DEFAULT_SERVER_CONFIG,
  };
}
