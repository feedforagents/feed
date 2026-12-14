import { expect, it } from "vitest";
import { promptFor, type Manifest } from "../src/doc.ts";

const manifest: Manifest = {
  published: "2026-12-15T00:00:00.000Z",
  changes: [{ action: "added", kind: "spec", spec: "spec/a.md", key: "spec/a.md", what: [], todo: [] }],
  regenerate: [],
  code: [],
  citations: [],
};

it("cuts a sync prompt to its limit without ending in half a character", () => {
  const skill = "skills/\u{1F600}/SKILL.md";
  const whole = promptFor(undefined, { skill, check: "pnpm check" });
  const limit = whole.indexOf("\u{1F600}") + 1;
  for (const prompt of [
    promptFor(manifest, { skill, check: "pnpm check" }, limit),
    promptFor(undefined, { skill, check: "pnpm check" }, limit),
  ]) {
    expect(prompt.length).toBeLessThanOrEqual(limit);
    expect(prompt).not.toMatch(/[\uD800-\uDBFF]$/);
    expect(whole.startsWith(prompt)).toBe(true);
  }
  expect(promptFor(undefined, { skill, check: "pnpm check" })).toBe(whole);
});
