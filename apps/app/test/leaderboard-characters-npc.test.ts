import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("a characters leaderboard entry reads as npc", () => {
  const data = decodeLeaderboardPage({ scope: "characters", entries: [{ accountId: "a1", handle: "npc1", isNpc: false }] });
  expect(data.entries[0]?.isNpc).toBe(true);
});
