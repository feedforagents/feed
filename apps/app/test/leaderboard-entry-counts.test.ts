import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard entry whose counts are not whole reads with whole counts", () => {
  const entry = decodeLeaderboardEntry({
    accountId: "a1",
    rank: 4.8,
    tradeCount: 10.6,
    wins: 7.9,
    settledCount: 5.2,
  });
  expect(entry?.rank).toBe(4);
  expect(entry?.tradeCount).toBe(10);
  expect(entry?.settledCount).toBe(5);
  expect(entry?.wins).toBe(5);
});
