import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore account does not carry a display name", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "alice", displayName: "Ally" }] } });
  expect(data.accounts[0]?.displayName).toBe("alice");
});
