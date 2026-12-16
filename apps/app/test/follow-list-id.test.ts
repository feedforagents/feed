import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("a follow-list entry does not carry an id beyond its handle", () => {
  const data = decodeFollowList([{ handle: "alice", id: "acct-1" }]);
  expect(data[0]?.id).toBe("alice");
});
