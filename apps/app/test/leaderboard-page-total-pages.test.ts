import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("leaderboard total pages cover every entry at the page size", () => {
  expect(decodeLeaderboardPage({ entries: [{ accountId: "a1", handle: "a" }], pageSize: 25, totalCount: 100, totalPages: 1 }).totalPages).toBe(4);
});
