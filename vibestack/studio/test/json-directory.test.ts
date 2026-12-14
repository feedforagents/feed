import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { componentsOf, projectName } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("a directory named catalog.json or package.json is not read as JSON", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-json-directory-"));
  roots.push(root);
  fs.mkdirSync(path.join(root, "generated", "stories", "catalog.json"), { recursive: true });
  fs.mkdirSync(path.join(root, "package.json"), { recursive: true });
  fs.mkdirSync(path.join(root, "apps", "x", "generated", "stories"), { recursive: true });
  fs.writeFileSync(path.join(root, "apps", "x", "generated", "stories", "catalog.json"), JSON.stringify({ version: 1, components: [] }));
  expect(componentsOf(root)).toEqual({ version: 1, components: [] });
  expect(projectName(root)).toBe(path.basename(root));
});
