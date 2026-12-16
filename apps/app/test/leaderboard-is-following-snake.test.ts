import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads a leaderboard following flag sent as is_following", () => {
  const data = decodeLeaderboardEntry({ handle: "alpha", is_following: true });
  expect(data?.isFollowing).toBe(true);
});
