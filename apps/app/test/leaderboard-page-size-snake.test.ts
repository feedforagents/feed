import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("reads a leaderboard page size sent as page_size", () => {
  const data = decodeLeaderboardPage({ page_size: 10 });
  expect(data.pageSize).toBe(10);
});
