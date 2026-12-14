import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { skillPath } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("a SKILL.md that is a directory does not hide the sync skill above it", () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), "vs-skill-directory-"));
  roots.push(parent);
  fs.mkdirSync(path.join(parent, ".agents", "skills", "sync"), { recursive: true });
  fs.writeFileSync(path.join(parent, ".agents", "skills", "sync", "SKILL.md"), "# Sync\n");
  const root = path.join(parent, "project");
  fs.mkdirSync(path.join(root, ".agents", "skills", "sync", "SKILL.md"), { recursive: true });
  expect(skillPath(root)).toBe(path.join("..", ".agents", "skills", "sync", "SKILL.md"));
});
