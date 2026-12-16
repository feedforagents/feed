import { expect, it } from "vitest";
import { decodeLeaderboard } from "../src/web/types.ts";

it("reads a leaderboard following flag sent as viewer_follows", () => {
  const data = decodeLeaderboard([{ handle: "alpha", viewer_follows: true }]);
  expect(data[0]?.isFollowing).toBe(true);
});
