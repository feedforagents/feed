import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { buildCommand } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("an apps entry that is not a directory does not stop the build", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-build-apps-"));
  roots.push(root);
  fs.writeFileSync(path.join(root, "pnpm-workspace.yaml"), "packages: []\n");
  fs.writeFileSync(path.join(root, "apps"), "not a directory\n");
  fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ scripts: { build: "echo build" } }));
  expect(buildCommand(root)).toEqual(["pnpm", ["run", "build"]]);
});
