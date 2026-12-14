import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { planPublish } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("a publish that names one spec twice is refused, not half-kept", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-publish-duplicate-"));
  roots.push(root);
  fs.mkdirSync(path.join(root, "spec"), { recursive: true });
  fs.writeFileSync(path.join(root, "spec", "a.md"), "# A\n\nprose\n");
  const plan = planPublish(root, {
    force: true,
    origins: [],
    files: [
      { file: "spec/a.md", base: null, text: "# A\n\nfirst\n" },
      { file: "spec/a.md", base: null, text: "# A\n\nsecond\n" },
    ],
  });
  expect(plan.status).toBe(400);
  if (plan.status === 400) expect(plan.body.error).toContain("spec/a.md");
});
