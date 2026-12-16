import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry a trade count", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, tradeCount: 7 });
  expect(data?.tradeCount).toBe(0);
});
