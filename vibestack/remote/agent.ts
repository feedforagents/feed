// Which files make up the box agent, and their digest. The agent directory on
// a box is named by the digest, so an old session keeps running its own copy
// while a new one uploads the current files beside it.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const HERE = import.meta.dirname;
/** box.ts from source, box.js from the published dist. */
export const AGENT_ENTRY = fs.existsSync(path.join(HERE, "box.ts")) ? "box.ts" : "box.js";

/** Absolute paths of the agent's files: this directory's modules and bootstrap.sh, without tests or declarations. */
export function agentFiles(dir: string = HERE): string[] {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(?:ts|js|sh)$/.test(entry.name)
      && !entry.name.endsWith(".d.ts") && !/\.test\.(?:ts|js)$/.test(entry.name) && entry.name !== "shim.sh")
    .map((entry) => entry.name)
    .sort()
    .map((name) => path.join(dir, name));
}

export function agentDigest(files: readonly string[]): string {
  const hash = createHash("sha256");
  for (const file of files) hash.update(path.basename(file)).update("\0").update(fs.readFileSync(file)).update("\0");
  return hash.digest("hex").slice(0, 16);
}
