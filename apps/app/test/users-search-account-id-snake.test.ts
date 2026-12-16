import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("reads a users-search account id sent as account_id", () => {
  const data = decodeUsersSearch([{ handle: "alpha", account_id: "u-9" }]);
  expect(data.accounts[0]?.accountId).toBe("u-9");
});
