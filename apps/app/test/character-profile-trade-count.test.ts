import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry a trade count", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a", kind: "npc", tradeCount: 7 }, posts: [] }, null);
  expect(data?.tradeCount).toBeNull();
});
