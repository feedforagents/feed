import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore account following flag sent as is_following", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "h1", is_following: true }] } });
  expect(data.accounts[0]?.viewerFollows).toBe(true);
});
