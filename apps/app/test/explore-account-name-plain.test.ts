import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore account name sent as name", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "ada", name: "Ada Lovelace" }] } });
  expect(data.accounts[0]?.displayName).toBe("Ada Lovelace");
});
