// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardPanel } from "../src/components/LeaderboardPanel.tsx";
import type { LeaderboardEntry } from "../src/components/LeaderboardTable.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const entry = (roiPct: number): LeaderboardEntry => ({
  rank: 1,
  accountId: "acct-1",
  displayName: "Ada",
  handle: "ada",
  netProfitPts: -0.04,
  roiPct,
  winRatePct: 50,
  volumePts: 10,
});

const renderPanel = (roiPct: number) => {
  const row = entry(roiPct);
  harness.render(
    <LeaderboardPanel
      rows={[row]}
      audience="all"
      onAudienceChange={() => {}}
      timeframe="ALL"
      onTimeframeChange={() => {}}
      page={1}
      totalPages={1}
      onPageChange={() => {}}
      viewerAccountId="acct-1"
      viewerPosition={row}
    />,
  );
  return harness.container?.textContent ?? "";
};

it("shows a sub-0.05% leaderboard ROI as 0.0% in the inspector and viewer bar, not -0.0% (spec/markets/economy.md, \"Equity, net profit, and leaderboard rank helpers\")", () => {
  const text = renderPanel(-0.04);
  expect(text).not.toContain("-0.0%");
  expect(text).toContain("0.0% ROI");
});

it("still signs a leaderboard ROI that rounds to a tenth (spec/markets/economy.md, \"Equity, net profit, and leaderboard rank helpers\")", () => {
  expect(renderPanel(12.34)).toContain("+12.3% ROI");
  expect(renderPanel(-3.21)).toContain("-3.2% ROI");
});
