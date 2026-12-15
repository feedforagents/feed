import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("leaderboard equity below balance plus positions reads at their sum", () => {
  expect(decodeLeaderboardEntry({ accountId: "a1", handle: "a", balanceCents: 5000, positionValueCents: 2000, equityCents: 100 })?.equityCents).toBe(7000);
});
