import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry a position value", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, positionValueCents: 500 });
  expect(data?.positionValueCents).toBe(0);
});
