import { expect, it } from "vitest";
import { decodeLeaderboardPosition } from "../src/web/types.ts";

it("a leaderboard position page is inside its total pages", () => {
  const pos = decodeLeaderboardPosition({ rank: 1, page: 3, totalCount: 50, totalPages: 1, entry: { accountId: "a1", handle: "a" } });
  expect(pos?.totalPages).toBe(3);
});
