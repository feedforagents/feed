import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("a follow-list entry does not read as parody", () => {
  const data = decodeFollowList([{ handle: "alice", isParody: true }]);
  expect(data[0]?.isParody).toBe(false);
});
