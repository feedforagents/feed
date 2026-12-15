import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard return reads from net profit over the starting grant", () => {
  expect(decodeLeaderboardEntry({ accountId: "a1", handle: "a", netProfitCents: 5000, startingGrantCents: 10000, returnPct: 0 })?.returnPct).toBe(50);
});
