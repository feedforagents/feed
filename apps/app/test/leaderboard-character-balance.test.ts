import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry a balance", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, balanceCents: 500 });
  expect(data?.balanceCents).toBe(0);
});
