import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("a follow-list entry does not carry a display name", () => {
  const data = decodeFollowList([{ handle: "alice", displayName: "Ally" }]);
  expect(data[0]?.displayName).toBe("alice");
});
