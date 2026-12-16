import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore account does not read as followed by you", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "alice", viewerFollows: true }] } });
  expect(data.accounts[0]?.viewerFollows).toBe(false);
});
