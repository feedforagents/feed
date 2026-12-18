import { expect, it } from "vitest";
import { decodeEconomy, decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads leaderboard net profit sent as netProfitInCents", () => {
  const data = decodeLeaderboardEntry({ accountId: "a1", handle: "hana", netProfitInCents: 12345 });
  expect(data?.netProfitCents).toBe(12345);
});

it("reads economy net profit sent as net_profit_in_cents", () => {
  const data = decodeEconomy({ economy: { accountId: "a1", net_profit_in_cents: 12345 } });
  expect(data.economy?.netProfitCents).toBe(12345);
});
