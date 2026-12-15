import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore account sent twice reads once", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "a", accountId: "a1" }, { handle: "a", accountId: "a1" }] } });
  expect(data.accounts).toHaveLength(1);
});
