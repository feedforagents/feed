import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("leaderboard position value below zero reads as zero and a grant that is not positive as the default grant", () => {
  const entry = decodeLeaderboardEntry({ handle: "a", positionValueCents: -100, startingGrantCents: 0 });
  expect(entry?.positionValueCents).toBe(0);
  expect(entry?.startingGrantCents).toBe(10000);
});
