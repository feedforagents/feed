import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard rank that is not a place reads as the fallback place", () => {
  expect(decodeLeaderboardEntry({ handle: "a", rank: -3 }, 7)?.rank).toBe(7);
});
