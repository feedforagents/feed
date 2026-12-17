import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads a leaderboard win rate sent as win_rate", () => {
  const data = decodeLeaderboardEntry({ accountId: "a1", win_rate: 0.75 });
  expect(data?.winRatePct).toBe(75);
});
