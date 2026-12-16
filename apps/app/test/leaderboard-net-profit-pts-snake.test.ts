import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads leaderboard net profit points sent as net_profit_pts", () => {
  const data = decodeLeaderboardEntry({ account_id: "a1", handle: "h", net_profit_pts: 12.5 });
  expect(data?.netProfitPts).toBe(12.5);
});
