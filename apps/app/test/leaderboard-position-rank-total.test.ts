import { expect, it } from "vitest";
import { decodeLeaderboardPosition } from "../src/web/types.ts";

it("a leaderboard position rank past the total count reads at the total", () => {
  expect(decodeLeaderboardPosition({ rank: 50, totalCount: 10, entry: { accountId: "a1", handle: "a" } })?.rank).toBe(10);
});
