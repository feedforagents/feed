import { expect, it } from "vitest";
import { decodeLeaderboardPosition } from "../src/web/types.ts";

it("the leaderboard position rank matches its entry rank", () => {
  const position = decodeLeaderboardPosition({ rank: 5, totalCount: 100, entry: { accountId: "a1", handle: "a", rank: 9 } });
  expect(position?.rank).toBe(9);
});
