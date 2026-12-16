import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry equity", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, equityCents: 900 });
  expect(data?.equityCents).toBe(0);
  expect(data?.equityPts).toBe(0);
});
