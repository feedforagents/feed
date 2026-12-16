import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("a character in the follow list does not carry a bio", () => {
  const data = decodeFollowList([{ handle: "bot", kind: "npc", bio: "hi" }]);
  expect(data[0]?.bio).toBe("");
});
