import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads a leaderboard win rate sent as win_rate_pct", () => {
  const data = decodeLeaderboardEntry({ account_id: "a1", handle: "h", win_rate_pct: 62.6 });
  expect(data?.winRatePct).toBe(63);
});
