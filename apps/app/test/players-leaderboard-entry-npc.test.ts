import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("a players leaderboard entry does not read as npc", () => {
  const data = decodeLeaderboardPage({ scope: "players", entries: [{ accountId: "u1", handle: "a", isNpc: true }] });
  expect(data.entries[0]?.isNpc).toBe(false);
});
