import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard entry does not read as followed by you", () => {
  const data = decodeLeaderboardEntry({ accountId: "a-1", handle: "alpha", isFollowing: true });
  expect(data?.isFollowing).toBe(false);
});
