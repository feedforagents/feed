import { expect, it } from "vitest";
import { decodeLeaderboardPosition } from "../src/web/types.ts";

it("a leaderboard rank is inside its total count", () => {
  const pos = decodeLeaderboardPosition({ rank: 9, totalCount: 2, entry: { accountId: "a1", handle: "a" } });
  expect(pos?.totalCount).toBe(9);
});
