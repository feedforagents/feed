import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("a follow-list entry does not carry an avatar", () => {
  const data = decodeFollowList([{ handle: "alice", avatarUrl: "a.png" }]);
  expect(data[0]?.avatarUrl).toBeNull();
});
