import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry a win count", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, wins: 4 });
  expect(data?.wins).toBe(0);
});
