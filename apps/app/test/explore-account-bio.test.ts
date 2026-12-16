import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore account does not carry a bio", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "alice", bio: "hello" }] } });
  expect(data.accounts[0]?.bio).toBe("");
});
