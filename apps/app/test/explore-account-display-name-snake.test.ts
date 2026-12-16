import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore account display name sent as display_name", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "alpha", display_name: "Alpha One" }] } });
  expect(data.accounts[0]?.displayName).toBe("Alpha One");
});
