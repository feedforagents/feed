import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("the leaderboard current user rank matches their entry in the page", () => {
  const page = decodeLeaderboardPage({ entries: [{ accountId: "a1", handle: "a", rank: 3 }], currentUser: { accountId: "a1", handle: "a", rank: 1 }, totalCount: 10 });
  expect(page.currentUser?.rank).toBe(3);
});
