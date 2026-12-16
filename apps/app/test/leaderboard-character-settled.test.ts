import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry a settled count", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, settledCount: 6 });
  expect(data?.settledCount).toBe(0);
});
