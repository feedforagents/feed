import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("the players leaderboard current user does not read as npc", () => {
  const data = decodeLeaderboardPage({ scope: "players", entries: [], currentUser: { accountId: "u1", handle: "a", isNpc: true } });
  expect(data.currentUser?.isNpc).toBe(false);
});
