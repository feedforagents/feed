import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads a leaderboard roi sent as roi_pct", () => {
  const data = decodeLeaderboardEntry({ account_id: "a1", handle: "h", roi_pct: 8.5 });
  expect(data?.roiPct).toBe(8.5);
});
