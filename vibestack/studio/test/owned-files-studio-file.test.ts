import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { ownedFiles } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("Studio still reads its owned files when .studio is a file", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-owned-studio-"));
  roots.push(root);
  fs.writeFileSync(path.join(root, ".studio"), "not a directory\n");
  expect(ownedFiles(root, { signOff: false })).toEqual({});
  const other = fs.mkdtempSync(path.join(os.tmpdir(), "vs-owned-studio-dir-"));
  roots.push(other);
  fs.mkdirSync(path.join(other, ".studio"), { recursive: true });
  fs.writeFileSync(path.join(other, ".studio", "state.json"), "{}\n");
  expect(ownedFiles(other, { signOff: false })).toEqual({ ".studio/state.json": "{}\n" });
});
