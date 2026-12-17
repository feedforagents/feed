import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads a leaderboard volume sent as volume_cents", () => {
  const data = decodeLeaderboardEntry({ accountId: "a1", volume_cents: 12345 });
  expect(data?.volumePts).toBe(123.45);
});
