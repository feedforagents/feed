import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { projectName } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("a package.json name that is not a name names its directory", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-project-name-"));
  roots.push(root);
  const manifest = (name: unknown) => fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ name }));
  manifest(123);
  expect(projectName(root)).toBe(path.basename(root));
  manifest("   ");
  expect(projectName(root)).toBe(path.basename(root));
  manifest("  feed  ");
  expect(projectName(root)).toBe("feed");
});
