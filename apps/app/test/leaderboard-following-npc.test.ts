import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not read as followed by you", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, isFollowing: true });
  expect(data?.isFollowing).toBe(false);
});
