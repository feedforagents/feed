import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("reads a leaderboard current user sent as current_user", () => {
  const data = decodeLeaderboardPage({ current_user: { account_id: "a1", handle: "h" } });
  expect(data.currentUser?.accountId).toBe("a1");
});
