import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("reads leaderboard total pages sent as total_pages", () => {
  const data = decodeLeaderboardPage({ total_pages: 7 });
  expect(data.totalPages).toBe(7);
});
