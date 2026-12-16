import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry a win rate", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, winRatePct: 75 });
  expect(data?.winRatePct).toBe(0);
});
