import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore account following flag sent as viewer_follows", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "alpha", viewer_follows: true }] } });
  expect(data.accounts[0]?.viewerFollows).toBe(true);
});
