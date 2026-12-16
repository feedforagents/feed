import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry a net profit", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, netProfitCents: 500 });
  expect(data?.netProfitPts).toBe(0);
});
