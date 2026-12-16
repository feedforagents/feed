import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("reads a leaderboard total count sent as total_count", () => {
  const data = decodeLeaderboardPage({ total_count: 123 });
  expect(data.totalCount).toBe(123);
});
