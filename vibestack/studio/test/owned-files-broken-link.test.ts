import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { ownedFiles } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("a broken link under .studio does not hide the files Studio owns", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-owned-files-"));
  roots.push(root);
  fs.mkdirSync(path.join(root, ".studio", "nested"), { recursive: true });
  fs.writeFileSync(path.join(root, ".studio", "state.json"), "{}");
  fs.symlinkSync(path.join(root, "missing"), path.join(root, ".studio", "broken.json"));
  fs.symlinkSync(path.join(root, ".studio", "nested"), path.join(root, ".studio", "dir-link"));
  expect(ownedFiles(root, { signOff: false })).toEqual({ ".studio/state.json": "{}" });
});
