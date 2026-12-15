import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("read numeric-string leaderboard rates as the numbers they name", () => {
  const entry = decodeLeaderboardEntry({ accountId: "a1", handle: "farhan", winRatePct: "62", returnPct: "12.5" });
  expect(entry?.winRatePct).toBe(62);
  expect(entry?.returnPct).toBe(12.5);
});
