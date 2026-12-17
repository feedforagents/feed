// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardPanel } from "../src/components/LeaderboardPanel.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads non-finite LeaderboardPanel trader metrics as zero and a fractional tradeCount as a whole count", () => {
  harness.render(
    <LeaderboardPanel
      rows={[]}
      audience="all"
      onAudienceChange={() => {}}
      timeframe="ALL"
      onTimeframeChange={() => {}}
      page={1}
      totalPages={1}
      onPageChange={() => {}}
      viewerPosition={{
        rank: 1,
        accountId: "a1",
        displayName: "Ada",
        handle: "ada",
        netProfitPts: Number.NaN,
        roiPct: Number.NaN,
        equityPts: Number.POSITIVE_INFINITY,
        winRatePct: Number.NaN,
        tradeCount: 3.9,
        volumePts: Number.NaN,
      }}
    />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("0 pts");
  expect(text).toContain("0%");
  expect(text).not.toContain("NaN");
  expect(text).not.toContain("Infinity");
  expect(text).not.toContain("3.9");
});
