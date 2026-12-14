// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardPanel } from "../src/components/LeaderboardPanel.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const viewerPosition = {
  rank: 14,
  accountId: "u-me",
  displayName: "You",
  handle: "trader",
  netProfitPts: 34.8,
  roiPct: 34.8,
  equityPts: 134.8,
  winRatePct: 58,
  tradeCount: 12,
  volumePts: 860,
};

it("the sticky viewer bar is the named group its label claims (spec/app/gameplayJourney.md, \"Story: Walk the full Feed gameplay loop from visitor to settlement\")", () => {
  harness.render(
    <LeaderboardPanel
      rows={[]}
      audience="all"
      onAudienceChange={() => {}}
      timeframe="7D"
      onTimeframeChange={() => {}}
      page={1}
      totalPages={1}
      onPageChange={() => {}}
      viewerAccountId="u-me"
      viewerPosition={viewerPosition}
    />,
  );
  const bar = harness.container?.querySelector('[aria-label="Your position"]');
  expect(bar).not.toBeNull();
  expect(bar?.getAttribute("role")).toBe("group");
  expect(bar?.textContent).toContain("@trader");
});

it("no viewer bar is rendered without a viewer position (spec/app/gameplayJourney.md, \"Story: Walk the full Feed gameplay loop from visitor to settlement\")", () => {
  harness.render(
    <LeaderboardPanel
      rows={[]}
      audience="all"
      onAudienceChange={() => {}}
      timeframe="7D"
      onTimeframeChange={() => {}}
      page={1}
      totalPages={1}
      onPageChange={() => {}}
    />,
  );
  expect(harness.container?.querySelector('[aria-label="Your position"]')).toBeNull();
});
