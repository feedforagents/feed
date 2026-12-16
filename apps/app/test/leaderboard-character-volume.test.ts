import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry a traded volume", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, volumePts: 12 });
  expect(data?.volumePts).toBe(0);
});
