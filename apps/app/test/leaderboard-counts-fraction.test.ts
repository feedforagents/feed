import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("leaderboard trade, win and settled counts that are fractional read as whole counts", () => {
  const entry = decodeLeaderboardEntry({ accountId: "a1", handle: "a", tradeCount: 2.5, wins: 1.5, settledCount: 3.5 });
  expect(entry?.tradeCount).toBe(2);
  expect(entry?.wins).toBe(1);
  expect(entry?.settledCount).toBe(3);
});
