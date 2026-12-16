import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry a return", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, returnPct: 12 });
  expect(data?.returnPct).toBe(0);
  expect(data?.roiPct).toBe(0);
});
