import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a profile balance below zero reads as zero points", () => {
  const bundle = decodeProfileBundle({ profile: { id: "a1", handle: "a", balanceCents: -100 }, posts: [] }, null);
  expect(bundle?.summary.balancePts).not.toContain("-");
});
