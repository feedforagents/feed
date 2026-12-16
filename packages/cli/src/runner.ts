import { parseArgs, type ParseArgsOptionsConfig } from "node:util";

export type FlagKind = "boolean" | "string";

export interface FlagSpec {
  readonly kind: FlagKind;
  readonly short?: string;
  readonly description: string;
}

export type FlagSpecs = Readonly<Record<string, FlagSpec>>;

export type FlagValues<F extends FlagSpecs> = {
  readonly [K in keyof F]: F[K]["kind"] extends "boolean" ? boolean : string | undefined;
};

export interface CliIo {
  readonly writeOut: (text: string) => void;
  readonly writeErr: (text: string) => void;
}

export interface CliContext {
  readonly rootDir: string;
  readonly cwd: string;
  readonly json: boolean;
  readonly io: CliIo;
}

export type CommandResult<T = unknown> =
  | { readonly ok: true; readonly data: T; readonly lines?: readonly string[] }
  | { readonly ok: false; readonly message: string; readonly exitCode?: number; readonly data?: T };

export interface CommandSpec<F extends FlagSpecs = FlagSpecs> {
  readonly name: string;
  readonly summary: string;
  readonly usage?: string;
  readonly flags?: F;
  readonly run: (
    args: { readonly flags: FlagValues<F>; readonly positionals: readonly string[] },
    ctx: CliContext,
  ) => CommandResult | Promise<CommandResult>;
}

export interface RegisteredCommand {
  readonly name: string;
  readonly summary: string;
  readonly usage?: string;
  readonly flags: FlagSpecs;
  readonly execute: (argv: readonly string[], ctx: CliContext) => Promise<CommandResult>;
}

export interface RunCliOptions {
  readonly argv: readonly string[];
  readonly commands: readonly RegisteredCommand[];
  readonly rootDir: string;
  readonly cwd: string;
  readonly io: CliIo;
}

function buildParseConfig(flags: FlagSpecs): ParseArgsOptionsConfig {
  const config: ParseArgsOptionsConfig = {
    json: { type: "boolean" },
    help: { type: "boolean", short: "h" },
  };
  for (const [name, spec] of Object.entries(flags)) {
    config[name] = spec.short ? { type: spec.kind, short: spec.short } : { type: spec.kind };
  }
  return config;
}

function extractFlags<F extends FlagSpecs>(
  specs: F,
  values: Record<string, string | boolean | (string | boolean)[] | undefined>,
): FlagValues<F> {
  const parsed: Record<string, boolean | string | undefined> = {};
  for (const [name, spec] of Object.entries(specs)) {
    const raw = values[name];
    if (spec.kind === "boolean") {
      parsed[name] = raw === true;
    } else {
      parsed[name] = typeof raw === "string" ? raw : undefined;
    }
  }
  return parsed as FlagValues<F>;
}

export function defineCommand<const F extends FlagSpecs = Record<never, never>>(
  spec: CommandSpec<F>,
): RegisteredCommand {
  const flags = (spec.flags ?? {}) as F;
  const parseConfig = buildParseConfig(flags);
  return {
    name: spec.name,
    summary: spec.summary,
    ...(spec.usage !== undefined ? { usage: spec.usage } : {}),
    flags,
    execute: async (argv, ctx) => {
      let parsed: ReturnType<typeof parseArgs>;
      try {
        parsed = parseArgs({
          args: [...argv],
          options: parseConfig,
          allowPositionals: true,
          strict: true,
        });
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return { ok: false, message, exitCode: 2 };
      }
      try {
        return await spec.run(
          {
            flags: extractFlags(flags, parsed.values),
            positionals: parsed.positionals,
          },
          ctx,
        );
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return { ok: false, message, exitCode: 1 };
      }
    },
  };
}

function describeFlag(name: string, spec: FlagSpec): string {
  const shortPrefix = spec.short ? `-${spec.short}, ` : "    ";
  const valueSuffix = spec.kind === "string" ? " <value>" : "";
  return `  ${shortPrefix}--${name}${valueSuffix}`;
}

function formatGlobalHelp(commands: readonly RegisteredCommand[]): string {
  const width = Math.max(4, ...commands.map((cmd) => cmd.name.length)) + 2;
  const lines = [
    "Usage: pnpm cli <command> [options]",
    "",
    "Commands:",
    `  ${"help".padEnd(width)}List commands or show help for one command`,
    ...commands.map((cmd) => `  ${cmd.name.padEnd(width)}${cmd.summary}`),
    "",
    "Global options:",
    "      --json             Emit structured JSON output",
    "  -h, --help             Show help",
    "",
  ];
  return lines.join("\n");
}

function formatCommandHelp(command: RegisteredCommand): string {
  const flagEntries = Object.entries(command.flags);
  const flagRows: readonly [string, string][] = [
    ...flagEntries.map(([name, spec]): [string, string] => [describeFlag(name, spec), spec.description]),
    ["      --json", "Emit structured JSON output"],
    ["  -h, --help", "Show help"],
  ];
  const width = Math.max(...flagRows.map(([label]) => label.length)) + 2;
  const lines = [
    `Usage: ${command.usage ?? `pnpm cli ${command.name} [options]`}`,
    "",
    command.summary,
    "",
    "Options:",
    ...flagRows.map(([label, desc]) => `${label.padEnd(width)}${desc}`),
    "",
  ];
  return lines.join("\n");
}

function commandManifest(command: RegisteredCommand) {
  return {
    name: command.name,
    summary: command.summary,
    usage: command.usage ?? `pnpm cli ${command.name} [options]`,
    flags: command.flags,
  };
}

function extractGlobalFlags(
  argv: readonly string[],
  commands: readonly RegisteredCommand[],
): { readonly json: boolean; readonly help: boolean; readonly rest: readonly string[] } {
  let json = false;
  let help = false;
  let passthrough = false;
  // The token after a string flag is that flag's value slot, even when it is spelled
  // --json or --help: taking it as a global flag would turn `status --package --help`
  // into a help screen that hides the missing value instead of the parse error it is.
  let command: RegisteredCommand | undefined;
  let expectValue = false;
  const rest: string[] = [];
  for (const token of argv) {
    if (passthrough || expectValue) {
      expectValue = false;
      rest.push(token);
      continue;
    }
    if (token === "--") {
      passthrough = true;
      rest.push(token);
      continue;
    }
    if (token === "--json") {
      json = true;
      continue;
    }
    if (token === "-h" || token === "--help") {
      help = true;
      continue;
    }
    rest.push(token);
    if (command === undefined) {
      command = commands.find((cmd) => cmd.name === token);
    } else {
      expectValue = takesNextTokenAsValue(command.flags, token);
    }
  }
  return { json, help, rest };
}

/** Whether `token` is a string flag spelled without `=`, so the next token is its value. */
function takesNextTokenAsValue(flags: FlagSpecs, token: string): boolean {
  const long = /^--([^=]+)$/.exec(token);
  if (long) return flags[long[1] ?? ""]?.kind === "string";
  const cluster = /^-([^-=]+)$/.exec(token);
  if (!cluster) return false;
  const shorts = new Map<string, FlagSpec>();
  for (const spec of Object.values(flags)) {
    if (spec.short) shorts.set(spec.short, spec);
  }
  const letters = cluster[1] ?? "";
  for (let i = 0; i < letters.length; i += 1) {
    const spec = shorts.get(letters.charAt(i));
    if (spec?.kind === "string") return i === letters.length - 1;
    if (spec === undefined && letters.charAt(i) !== "h") return false;
  }
  return false;
}

function emitJson(io: CliIo, payload: unknown): void {
  io.writeOut(`${JSON.stringify(payload, null, 2)}\n`);
}

function emitFailure(io: CliIo, json: boolean, command: string | undefined, message: string, data?: unknown): void {
  if (json) {
    emitJson(io, {
      ok: false,
      ...(command !== undefined ? { command } : {}),
      error: message,
      ...(data !== undefined ? { data } : {}),
    });
    return;
  }
  io.writeErr(`error: ${message}\n`);
}

export async function runCli(options: RunCliOptions): Promise<number> {
  const { json, help, rest } = extractGlobalFlags(options.argv, options.commands);
  const byName = new Map(options.commands.map((cmd) => [cmd.name, cmd]));
  const [first, ...tail] = rest;

  if (first === undefined || (first === "help" && (help || tail[0] === undefined))) {
    if (json) {
      emitJson(options.io, { ok: true, command: "help", data: { commands: options.commands.map(commandManifest) } });
    } else {
      options.io.writeOut(formatGlobalHelp(options.commands));
    }
    return 0;
  }

  if (first === "help") {
    const targetName = tail[0];
    const target = byName.get(targetName);
    if (!target) {
      emitFailure(options.io, json, "help", `Unknown command "${targetName}". Run "pnpm cli --help" to list commands.`);
      return 2;
    }
    if (json) {
      emitJson(options.io, { ok: true, command: "help", data: commandManifest(target) });
    } else {
      options.io.writeOut(formatCommandHelp(target));
    }
    return 0;
  }

  const command = byName.get(first);
  if (!command) {
    emitFailure(options.io, json, undefined, `Unknown command "${first}". Run "pnpm cli --help" to list commands.`);
    return 2;
  }

  if (help) {
    if (json) {
      emitJson(options.io, { ok: true, command: "help", data: commandManifest(command) });
    } else {
      options.io.writeOut(formatCommandHelp(command));
    }
    return 0;
  }

  const ctx: CliContext = {
    rootDir: options.rootDir,
    cwd: options.cwd,
    json,
    io: options.io,
  };
  const result = await command.execute(tail, ctx);
  if (!result.ok) {
    emitFailure(options.io, json, command.name, result.message, result.data);
    return result.exitCode ?? 1;
  }
  if (json) {
    emitJson(options.io, { ok: true, command: command.name, data: result.data });
  } else if (result.lines) {
    options.io.writeOut(`${result.lines.join("\n")}\n`);
  }
  return 0;
}
