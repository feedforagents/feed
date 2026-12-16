import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, expect, it } from "vitest";
import { listPrototypes } from "../src/prototypes.ts";

const root = mkdtempSync(join(tmpdir(), "studio-prototypes-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

it("a prototype title holds no lone surrogate, from an entity or from the length cut", () => {
  mkdirSync(join(root, "prototype"), { recursive: true });
  writeFileSync(join(root, "prototype", "index.html"), `<title>A &#xD800; B</title>`);
  writeFileSync(join(root, "prototype", "long.html"), `<title>${"x".repeat(79)}\u{1F600}tail</title>`);
  const titles = Object.fromEntries(listPrototypes(root, 0).files.map((f) => [f.file, f.title]));
  expect(titles["index.html"]).toBe("A &#xD800; B");
  expect(titles["long.html"]).toBe(`${"x".repeat(79)}\u{1F600}`);
});
