import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard entry does not read as npc", () => {
  const data = decodeLeaderboardEntry({ accountId: "a-1", handle: "alpha", isNpc: true });
  expect(data?.isNpc).toBe(false);
});
