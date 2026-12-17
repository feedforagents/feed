import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, expect, it } from "vitest";
import { dirsUnder } from "../depot.ts";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-depot-"));
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));
fs.mkdirSync(path.join(root, "a/b/c"), { recursive: true });

it("stops at the depth it was given, however it is spelled", () => {
  expect(dirsUnder(root, 2)).toEqual(["", "a", "a/b"]);
  expect(dirsUnder(root, 2.5)).toEqual(["", "a", "a/b"]);
  expect(dirsUnder(root, -1)).toEqual([""]);
  expect(dirsUnder(root, Number.NaN)).toEqual([""]);
});
