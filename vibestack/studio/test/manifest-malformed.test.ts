import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { readManifest } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("a malformed publish manifest does not hide the whole project", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-manifest-"));
  roots.push(root);
  fs.mkdirSync(path.join(root, ".studio"), { recursive: true });
  const write = (text: string) => fs.writeFileSync(path.join(root, ".studio", "manifest.json"), text);
  write("{broken");
  expect(readManifest(root)).toBeUndefined();
  write(JSON.stringify({ published: "2026-12-15", changes: "nope", regenerate: [], code: [], citations: [] }));
  expect(readManifest(root)).toBeUndefined();
  write(JSON.stringify({ published: "2026-12-15", changes: [{ action: "changed", kind: "spec", spec: "spec/a.md", key: "spec/a.md" }], regenerate: [], code: [], citations: [] }));
  expect(readManifest(root)).toBeUndefined();
  const good = { published: "2026-12-15", changes: [], regenerate: [], code: [], citations: [] };
  write(JSON.stringify(good));
  expect(readManifest(root)).toEqual(good);
});
