import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("an Explore account does not carry an avatar", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "alice", avatarUrl: "a.png" }] } });
  expect(data.accounts[0]?.avatarUrl).toBeNull();
});
