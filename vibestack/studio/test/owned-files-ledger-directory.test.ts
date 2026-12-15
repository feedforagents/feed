import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { ownedFiles } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("Studio still reads its owned files when the ledger is a directory", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-owned-ledger-"));
  roots.push(root);
  fs.mkdirSync(path.join(root, "spec", "lock.json"), { recursive: true });
  fs.mkdirSync(path.join(root, ".studio"), { recursive: true });
  fs.writeFileSync(path.join(root, ".studio", "state.json"), "{}\n");
  expect(ownedFiles(root, { signOff: true })).toEqual({ ".studio/state.json": "{}\n" });
  const other = fs.mkdtempSync(path.join(os.tmpdir(), "vs-owned-ledger-file-"));
  roots.push(other);
  fs.mkdirSync(path.join(other, "spec"), { recursive: true });
  fs.writeFileSync(path.join(other, "spec", "lock.json"), "{}\n");
  expect(ownedFiles(other, { signOff: true })).toEqual({ "spec/lock.json": "{}\n" });
});
