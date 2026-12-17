// @vitest-environment happy-dom
import { expect, test } from "vitest";
import { LeaderboardTable } from "../src/components/LeaderboardTable.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

test("a leaderboard row with non-finite ROI shows the missing-value dash, not NaN percent", () => {
  harness.render(
    <LeaderboardTable
      rows={[{
        rank: 1,
        accountId: "a1",
        displayName: "Ada",
        handle: "ada",
        netProfitPts: 10,
        returnPct: Number.NaN,
        winRatePct: 50,
        volumePts: 100,
      }]}
    />,
  );
  expect(harness.container?.textContent).not.toContain("NaN%");
  expect(harness.container?.textContent).toContain("—");
});
