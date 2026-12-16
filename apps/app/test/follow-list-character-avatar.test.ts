import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("a character in the follow list does not carry an avatar", () => {
  const data = decodeFollowList([{ handle: "bot", kind: "npc", avatarUrl: "a.png" }]);
  expect(data[0]?.avatarUrl).toBeNull();
});
