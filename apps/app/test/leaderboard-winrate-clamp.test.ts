import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard win rate outside 0-100 reads inside it", () => {
  expect(decodeLeaderboardEntry({ handle: "a", winRatePct: 150 })?.winRatePct).toBe(100);
  expect(decodeLeaderboardEntry({ handle: "a", winRatePct: -20 })?.winRatePct).toBe(0);
});
