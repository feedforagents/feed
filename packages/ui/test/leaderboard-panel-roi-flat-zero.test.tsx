// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardPanel } from "../src/components/LeaderboardPanel.tsx";
import type { LeaderboardEntry } from "../src/components/LeaderboardTable.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const entry: LeaderboardEntry = {
  rank: 1, accountId: "a1", displayName: "Ada", handle: "ada",
  netProfitPts: -0.4, roiPct: -0.04, winRatePct: 50, volumePts: 10,
};

it("a sub-0.05% ROI loss reads as flat 0.0% in the inspector and viewer bar, like the table", () => {
  harness.render(
    <LeaderboardPanel rows={[entry]} audience="all" onAudienceChange={() => {}}
      timeframe="ALL" onTimeframeChange={() => {}} page={1} totalPages={1}
      onPageChange={() => {}} viewerAccountId="a1" viewerPosition={entry} />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).not.toContain("-0.0%");
  expect(text).toContain("0.0% ROI");
});
