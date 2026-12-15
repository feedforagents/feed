import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("leaderboard wins above the settled count read at the settled count", () => {
  expect(decodeLeaderboardEntry({ accountId: "a1", handle: "a", wins: 5, settledCount: 3 })?.wins).toBe(3);
});
