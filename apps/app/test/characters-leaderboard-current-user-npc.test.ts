import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("the characters leaderboard current user reads as npc", () => {
  const data = decodeLeaderboardPage({ scope: "characters", entries: [], currentUser: { accountId: "u1", handle: "a", isNpc: false } });
  expect(data.currentUser?.isNpc).toBe(true);
});
