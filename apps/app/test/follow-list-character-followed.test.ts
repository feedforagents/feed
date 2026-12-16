import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("a character in the follow list does not read as followed by you", () => {
  const data = decodeFollowList([{ handle: "bot", kind: "npc", viewerFollows: true }]);
  expect(data[0]?.viewerFollows).toBe(false);
});
