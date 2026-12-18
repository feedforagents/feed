import { expect, it } from "vitest";
import { decodeEconomy, decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads leaderboard equity sent as equityInCents", () => {
  const data = decodeLeaderboardEntry({ accountId: "a1", handle: "hana", equityInCents: 12345 });
  expect(data?.equityCents).toBe(12345);
});

it("reads economy equity sent as equity_in_cents", () => {
  const data = decodeEconomy({ economy: { accountId: "a1", equity_in_cents: 12345 } });
  expect(data.economy?.equityCents).toBe(12345);
});
