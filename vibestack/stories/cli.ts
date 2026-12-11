#!/usr/bin/env node
// `node <tool>/stories/cli.ts gen [--watch | --check]`, run from the project whose components it reads.
import { watch } from "node:fs";
import { enableCompileCache } from "node:module";

/** The one command and its flags, or null for anything else: a mistyped flag is a usage error, never a plain `gen` that writes. */
export function parseStoriesArgs(argv: readonly string[]): { watch: boolean; check: boolean } | null {
  if (argv[0] !== "gen") return null;
  let watching = false;
  let checking = false;
  for (const arg of argv.slice(1)) {
    if (arg === "--watch" && !watching) watching = true;
    else if (arg === "--check" && !checking) checking = true;
    else return null;
  }
  // `--check` only sets the exit code of a single run, so beside `--watch` it would be silently dropped.
  return watching && checking ? null : { watch: watching, check: checking };
}

if (import.meta.main) {
  const parsed = parseStoriesArgs(process.argv.slice(2));
  if (!parsed) {
    console.error("usage: stories gen [--watch | --check]");
    process.exit(2);
  }

  // Before the TypeScript compiler loads: most of a run that finds nothing changed is compiling it.
  enableCompileCache();
  const { generator, listener } = await import("./emit.ts");

  const root = process.cwd();
  const run = generator({ root });
  /** Brings the output up to date and says what changed, if anything did; false when a component could not be given stories. */
  function once(observe?: (file: string) => void): boolean {
    const start = performance.now();
    const { index, written, removed, analyzed, diagnostics } = run(observe);
    const stories = index.components.reduce((sum, c) => sum + c.stories.length, 0);
    if (analyzed || written.length || removed.length)
      console.log(`${index.components.length} components, ${stories} stories: ${analyzed} files analyzed, ${written.length} written, ${removed.length} removed in ${Math.round(performance.now() - start)} ms`);
    for (const line of diagnostics) console.error(`✗ ${line}`);
    return diagnostics.length === 0;
  }

  if (parsed.watch) {
    const local = watch(root, { recursive: true }, (_, file) => changed.change(file ?? undefined));
    const changed = listener(root, undefined, once);
    local.once("close", changed.close);
  } else if (!once() && parsed.check) process.exit(1);
}
