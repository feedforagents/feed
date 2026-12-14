import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { componentsOf } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("one malformed component catalog does not hide every component", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-catalog-"));
  roots.push(root);
  const catalog = (dir: string, text: string) => {
    fs.mkdirSync(path.join(root, dir, "generated", "stories"), { recursive: true });
    fs.writeFileSync(path.join(root, dir, "generated", "stories", "catalog.json"), text);
  };
  catalog(".", "{broken");
  catalog("apps/web", JSON.stringify({ version: 1, components: "nope" }));
  catalog("packages/ui", JSON.stringify({
    version: 1,
    components: [
      { name: "Badge", source: { file: "src/Badge.tsx", line: 1 } },
      { name: "Broken" },
    ],
  }));
  const index = componentsOf(root);
  expect(index?.components.map((c) => [c.name, c.source.file])).toEqual([["Badge", "packages/ui/src/Badge.tsx"]]);
});
