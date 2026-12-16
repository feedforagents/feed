import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("reads a users-search account display name sent as display_name", () => {
  const data = decodeUsersSearch([{ handle: "alpha", display_name: "Alpha A" }]);
  expect(data.accounts[0]?.displayName).toBe("Alpha A");
});
