import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry a following count", () => {
  const data = decodeProfileBundle({ profile: { id: "c1", handle: "bot", kind: "npc", followingCount: 7 } }, null);
  expect(data?.summary.followingCount).toBe(0);
});
