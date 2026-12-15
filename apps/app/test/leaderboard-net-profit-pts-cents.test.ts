import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("leaderboard net profit points read from the cents they name", () => {
  expect(decodeLeaderboardEntry({ accountId: "a1", handle: "a", netProfitCents: 5000, netProfitPts: 0 })?.netProfitPts).toBe(50);
});
