import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a users-search account does not carry an avatar", () => {
  const data = decodeUsersSearch([{ handle: "alice", avatarUrl: "a.png" }]);
  expect(data.accounts[0]?.avatarUrl).toBeNull();
});
