import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { componentsOf } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("an apps or packages entry that is not a directory does not hide components", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-components-apps-"));
  roots.push(root);
  fs.writeFileSync(path.join(root, "apps"), "not a directory\n");
  fs.writeFileSync(path.join(root, "packages"), "not a directory\n");
  expect(componentsOf(root)).toBeUndefined();
  fs.mkdirSync(path.join(root, "generated", "stories"), { recursive: true });
  fs.writeFileSync(path.join(root, "generated", "stories", "catalog.json"), JSON.stringify({ version: 1, components: [] }));
  expect(componentsOf(root)).toEqual({ version: 1, components: [] });
});
