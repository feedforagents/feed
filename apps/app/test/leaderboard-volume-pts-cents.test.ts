import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("leaderboard volume points read from the cents they name", () => {
  expect(decodeLeaderboardEntry({ accountId: "a1", handle: "a", volumeCents: 5000, volumePts: 0 })?.volumePts).toBe(50);
});
