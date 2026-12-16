import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a users-search account does not carry a bio", () => {
  const data = decodeUsersSearch([{ handle: "alice", bio: "hello" }]);
  expect(data.accounts[0]?.bio).toBe("");
});
