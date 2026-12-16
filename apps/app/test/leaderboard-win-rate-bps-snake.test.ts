import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads a leaderboard win rate sent as win_rate_bps", () => {
  const data = decodeLeaderboardEntry({ account_id: "a1", handle: "h", win_rate_bps: 6200 });
  expect(data?.winRatePct).toBe(62);
});
