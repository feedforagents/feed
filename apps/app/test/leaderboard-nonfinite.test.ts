import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a non-finite leaderboard win rate or return is not read as a number", () => {
  const entry = decodeLeaderboardEntry({
    handle: "ada",
    winRatePct: Number.NaN,
    winRateBps: 6200,
    returnPct: Number.POSITIVE_INFINITY,
    returnBps: 1250,
  });
  expect(entry?.winRatePct).toBe(62);
  expect(entry?.returnPct).toBe(12.5);
  const bare = decodeLeaderboardEntry({ handle: "bob", winRatePct: Number.NaN, returnPct: Number.NaN });
  expect(bare?.winRatePct).toBe(0);
  expect(bare?.returnPct).toBe(0);
});
