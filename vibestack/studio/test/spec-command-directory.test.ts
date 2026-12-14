import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { NODE, specCommand } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("a spec command that is a directory does not stop the search for one", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-spec-command-"));
  roots.push(root);
  fs.mkdirSync(path.join(root, "node_modules", ".bin", "spec"), { recursive: true });
  fs.mkdirSync(path.join(root, "vibestack"));
  const vendored = path.join(root, "vibestack", "spec.ts");
  fs.writeFileSync(vendored, "");
  expect(specCommand(root, ["check"])).toEqual([NODE, [vendored, "check"]]);
});
