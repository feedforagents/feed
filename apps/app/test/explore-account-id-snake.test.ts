import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore account id sent as account_id", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "alpha", account_id: "u-42" }] } });
  expect(data.accounts[0]?.accountId).toBe("u-42");
});
