import { expect, it } from "vitest";
import { decodeEconomy, decodeLeaderboardEntry, decodeViewer } from "../src/web/types.ts";

it("reads a viewer starting grant sent as startingGrantInCents", () => {
  const data = decodeViewer({ accountId: "a1", handle: "hana", startingGrantInCents: 25000 });
  expect(data?.startingGrantCents).toBe(25000);
});

it("reads a leaderboard starting grant sent as starting_grant_in_cents", () => {
  const data = decodeLeaderboardEntry({ accountId: "a1", handle: "hana", starting_grant_in_cents: 25000 });
  expect(data?.startingGrantCents).toBe(25000);
});

it("reads an economy starting grant sent as startingGrantInCents", () => {
  const data = decodeEconomy({ economy: { accountId: "a1", startingGrantInCents: 25000 } });
  expect(data.economy?.startingGrantCents).toBe(25000);
});
