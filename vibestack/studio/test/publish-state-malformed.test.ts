import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { planPublish } from "../src/project.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("a malformed Studio state does not stop a publish", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-publish-state-"));
  roots.push(root);
  fs.mkdirSync(path.join(root, "spec"), { recursive: true });
  fs.mkdirSync(path.join(root, ".studio"), { recursive: true });
  fs.writeFileSync(path.join(root, "spec", "a.md"), "# A\n\nprose\n");
  const publish = () => planPublish(root, {
    force: true,
    origins: [],
    files: [{ file: "spec/a.md", base: null, text: "# A\n\nchanged\n" }],
  });
  fs.writeFileSync(path.join(root, ".studio", "state.json"), "{broken");
  const broken = publish();
  expect(broken.status).toBe(200);
  if (broken.status === 200) expect(broken.state.baseline).toEqual({ "spec/a.md": "# A\n\nprose\n" });
  fs.writeFileSync(path.join(root, ".studio", "state.json"), JSON.stringify({ baseline: "nope", ids: [] }));
  const misshapen = publish();
  expect(misshapen.status).toBe(200);
  if (misshapen.status === 200) expect(misshapen.state.baseline).toEqual({ "spec/a.md": "# A\n\nprose\n" });
});
