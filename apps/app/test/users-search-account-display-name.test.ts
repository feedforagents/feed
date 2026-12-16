import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a users-search account does not carry a display name", () => {
  const data = decodeUsersSearch([{ handle: "alice", displayName: "Ally" }]);
  expect(data.accounts[0]?.displayName).toBe("alice");
});
