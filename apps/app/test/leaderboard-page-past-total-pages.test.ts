import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("a leaderboard page past its total pages reads at the last page", () => {
  const page = decodeLeaderboardPage({ entries: [{ accountId: "a1", handle: "a" }], page: 5, totalPages: 2, totalCount: 30, pageSize: 25 });
  expect(page.page).toBe(2);
});
