import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("your own account in Explore does not read as followed by you", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "v", accountId: "v1", viewerFollows: true }] } }, "v1");
  expect(data.accounts[0]?.viewerFollows).toBe(false);
});
