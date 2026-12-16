import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a users-search account does not read as followed by you", () => {
  const data = decodeUsersSearch([{ handle: "alice", viewerFollows: true }]);
  expect(data.accounts[0]?.viewerFollows).toBe(false);
});
