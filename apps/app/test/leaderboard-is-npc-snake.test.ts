import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads a leaderboard npc flag sent as is_npc", () => {
  const data = decodeLeaderboardEntry({ handle: "alpha", is_npc: true });
  expect(data?.isNpc).toBe(true);
});
