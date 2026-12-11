import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { statusCommand } from "../src/commands/status.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

describe("status workspace packages", () => {
  test("includes a package reached through a directory symlink", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "feed-status-"));
    roots.push(root);
    fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ name: "root" }));
    const real = path.join(root, "elsewhere", "linked");
    fs.mkdirSync(real, { recursive: true });
    fs.writeFileSync(path.join(real, "package.json"), JSON.stringify({ name: "@repo/linked", scripts: { test: "vitest" } }));
    fs.mkdirSync(path.join(root, "packages"), { recursive: true });
    fs.symlinkSync(real, path.join(root, "packages", "linked"), "dir");
    const io = { writeOut: () => {}, writeErr: () => {} };
    const result = await statusCommand.execute([], { rootDir: root, cwd: root, json: true, io });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.message);
    expect((result.data as { packages: { name: string; path: string }[] }).packages).toEqual([
      expect.objectContaining({ name: "@repo/linked", path: "packages/linked" }),
    ]);
  });
});
