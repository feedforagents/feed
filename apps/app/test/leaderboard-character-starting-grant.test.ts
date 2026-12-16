import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry a starting grant", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, startingGrantCents: 20000 });
  expect(data?.startingGrantCents).toBe(0);
});
