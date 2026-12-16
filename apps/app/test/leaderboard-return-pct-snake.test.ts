import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads a leaderboard return sent as return_pct", () => {
  const data = decodeLeaderboardEntry({ account_id: "a1", handle: "h", return_pct: 12.5 });
  expect(data?.returnPct).toBe(12.5);
});
