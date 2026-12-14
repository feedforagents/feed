import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { listPrototypes } from "../src/prototypes.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("a prototype title in a comment or script is not the page title", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-proto-title-"));
  roots.push(root);
  fs.mkdirSync(path.join(root, "prototype"));
  fs.writeFileSync(path.join(root, "prototype", "commented.html"),
    "<!-- <title>Draft</title> --><html><head><title>Home</title></head></html>\n");
  fs.writeFileSync(path.join(root, "prototype", "scripted.html"),
    '<script>const t = "<title>Draft</title>";</script><html><head><title>Settings</title></head></html>\n');
  const listed = listPrototypes(root, 0);
  expect(listed.files.map((file) => [file.file, file.title])).toEqual([
    ["commented.html", "Home"],
    ["scripted.html", "Settings"],
  ]);
});
