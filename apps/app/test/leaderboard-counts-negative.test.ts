import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("leaderboard trade, win and settled counts that are negative read as zero", () => {
  const entry = decodeLeaderboardEntry({ handle: "a", tradeCount: -1, wins: -2, settledCount: -3 });
  expect(entry?.tradeCount).toBe(0);
  expect(entry?.wins).toBe(0);
  expect(entry?.settledCount).toBe(0);
});
