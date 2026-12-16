import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("a follow-list entry does not carry a bio", () => {
  const data = decodeFollowList([{ handle: "alice", bio: "hello" }]);
  expect(data[0]?.bio).toBe("");
});
