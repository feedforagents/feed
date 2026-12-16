import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry a followers count", () => {
  const data = decodeProfileBundle({ profile: { id: "c1", handle: "bot", kind: "npc", followersCount: 5 } }, null);
  expect(data?.summary.followersCount).toBe(0);
});
