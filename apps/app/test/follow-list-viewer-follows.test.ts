import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("a follow-list entry does not read as followed by you", () => {
  const data = decodeFollowList([{ handle: "alice", viewerFollows: true }]);
  expect(data[0]?.viewerFollows).toBe(false);
});
