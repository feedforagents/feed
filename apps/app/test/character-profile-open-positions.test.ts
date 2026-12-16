import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry an open position count", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a", kind: "npc", openPositionCount: 3 }, posts: [] }, null);
  expect(data?.openPositionCount).toBeNull();
});
