import { expect, it } from "vitest";
import { decodeLeaderboardPage, decodeLeaderboardPosition } from "../src/web/types.ts";

it("leaderboard paging that is not whole reads as whole pages", () => {
  const page = decodeLeaderboardPage({ entries: [], page: 2.9, pageSize: 25.9, totalCount: 100.7, totalPages: 4.9 });
  expect(page.page).toBe(2);
  expect(page.pageSize).toBe(25);
  expect(page.totalCount).toBe(100);
  expect(page.totalPages).toBe(4);
  const position = decodeLeaderboardPosition({ rank: 7, page: 3.8, totalCount: 41.6, totalPages: 2.5, entry: { accountId: "a1", handle: "alice", rank: 7 } });
  expect(position?.page).toBe(3);
  expect(position?.totalCount).toBe(41);
  expect(position?.totalPages).toBe(2);
});
