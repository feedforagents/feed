import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry a balance", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a", kind: "npc", balanceCents: 500 }, posts: [] }, null);
  expect(data?.summary.balancePts).toBeUndefined();
});
