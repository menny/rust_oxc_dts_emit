// Command-line flag definitions, subcommands, and parsed argument maps.
export type FlagKind = "boolean" | "string" | "number";

export interface CliOption {
  readonly name: string;
  readonly alias?: string;
  readonly kind: FlagKind;
  readonly description: string;
  readonly required?: boolean;
  readonly defaultValue?: boolean | string | number;
}

export interface CliCommand {
  readonly name: string;
  readonly summary: string;
  readonly options: readonly CliOption[];
  readonly subcommands?: readonly CliCommand[];
}

export interface ParsedArgs {
  readonly commandPath: readonly string[];
  readonly flags: Readonly<Record<string, boolean | string | number>>;
  readonly positionals: readonly string[];
}

export function parseFlagArgs(argv: readonly string[]): ParsedArgs {
  const flags: Record<string, boolean | string | number> = {};
  const positionals: string[] = [];
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const [key, value] = token.slice(2).split("=");
      flags[key] = value ?? true;
    } else {
      positionals.push(token);
    }
  }
  return { commandPath: [], flags, positionals };
}
