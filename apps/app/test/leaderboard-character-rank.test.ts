import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry a rank", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, rank: 3 });
  expect(data?.rank).toBe(0);
});
