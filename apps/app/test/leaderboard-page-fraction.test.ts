import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("leaderboard page, page size and totals that are fractional read as whole numbers", () => {
  const page = decodeLeaderboardPage({ entries: [], page: 1.9, pageSize: 25.5, totalCount: 40.7, totalPages: 2.5 });
  expect(page.page).toBe(1);
  expect(page.pageSize).toBe(25);
  expect(page.totalCount).toBe(40);
  expect(page.totalPages).toBe(2);
});
