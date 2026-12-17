import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads a leaderboard volume sent as volume_pts", () => {
  const data = decodeLeaderboardEntry({ accountId: "a1", volume_pts: 123 });
  expect(data?.volumePts).toBe(123);
});
