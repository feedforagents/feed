import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("a follower sent twice reads once in the follow list", () => {
  const rows = decodeFollowList([
    { id: "u1", handle: "ada", displayName: "Ada" },
    { id: "u1", handle: "ada", displayName: "Ada again" },
    { id: "u2", handle: "bob", displayName: "Bob" },
  ]);
  expect(rows.map((r) => r.handle)).toEqual(["ada", "bob"]);
  expect(rows[0]?.displayName).toBe("Ada");
});
