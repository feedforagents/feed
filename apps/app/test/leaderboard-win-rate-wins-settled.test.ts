import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard win rate reads from its wins and settled count", () => {
  expect(decodeLeaderboardEntry({ accountId: "a1", handle: "a", wins: 3, settledCount: 4, winRatePct: 0 })?.winRatePct).toBe(75);
});
