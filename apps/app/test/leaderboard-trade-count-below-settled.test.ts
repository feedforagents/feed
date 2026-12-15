import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard trade count below its settled count reads at the settled count", () => {
  expect(decodeLeaderboardEntry({ accountId: "a1", handle: "a", tradeCount: 2, settledCount: 5 })?.tradeCount).toBe(5);
});
