import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("leaderboard volume below zero reads as zero", () => {
  expect(decodeLeaderboardEntry({ handle: "a", volumePts: -5 })?.volumePts).toBe(0);
  expect(decodeLeaderboardEntry({ handle: "a", volumeCents: -1000 })?.volumePts).toBe(0);
});
