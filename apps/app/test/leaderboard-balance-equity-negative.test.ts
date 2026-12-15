import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("leaderboard balance and equity below zero read as zero", () => {
  const entry = decodeLeaderboardEntry({ accountId: "a1", handle: "a", balanceCents: -100, equityCents: -50, netProfitCents: -25 });
  expect(entry?.balanceCents).toBe(0);
  expect(entry?.equityCents).toBe(0);
  expect(entry?.equityPts).toBe(0);
});
