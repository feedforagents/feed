import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("reads a users-search account following flag sent as is_following", () => {
  const data = decodeUsersSearch([{ handle: "h1", is_following: true }]);
  expect(data.accounts[0]?.viewerFollows).toBe(true);
});
