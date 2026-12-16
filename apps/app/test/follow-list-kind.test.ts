import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("a follow-list entry does not carry a kind", () => {
  const data = decodeFollowList([{ handle: "alice", kind: "npc" }]);
  expect(data[0]?.kind).toBe("user");
});
