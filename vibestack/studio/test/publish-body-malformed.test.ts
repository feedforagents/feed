import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { planPublish } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("a malformed publish body is refused, not thrown", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-publish-malformed-"));
  roots.push(root);
  fs.mkdirSync(path.join(root, "spec"), { recursive: true });
  fs.writeFileSync(path.join(root, "spec", "a.md"), "# A\n\nprose\n");
  for (const malformed of [
    {},
    { files: "spec/a.md", origins: [] },
    { files: [null], origins: [] },
    { files: [{ file: "spec/a.md", base: null, text: 42 }], origins: [] },
    { files: [], origins: "heading-1" },
    { files: [], origins: [["heading-1", 42]] },
  ]) {
    expect(planPublish(root, malformed as never).status).toBe(400);
  }
});
