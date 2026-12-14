// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PerpPriceChart } from "../src/components/PerpPriceChart.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

// Children of role="img" are presentational, so an error/empty overlay
// rendered inside the chart's img region is never exposed to assistive
// tech: the user hears only the chart label, not why there is no chart.
it("a chart error is not swallowed by the chart's img region", () => {
  harness.render(
    <PerpPriceChart
      ticker="XTRPC"
      data={[]}
      currentPrice={100}
      timeRange="1H"
      onTimeRangeChange={() => {}}
      error="History unavailable."
    />,
  );
  const img = harness.container?.querySelector('[role="img"][aria-label="$XTRPC perpetual price chart"]');
  expect(img).not.toBeNull();
  expect(img?.textContent).not.toContain("History unavailable.");
  expect(harness.container?.textContent).toContain("History unavailable.");
});

it("a chart empty message is not swallowed by the chart's img region", () => {
  harness.render(
    <PerpPriceChart ticker="XTRPC" data={[]} currentPrice={100} timeRange="1H" onTimeRangeChange={() => {}} />,
  );
  const img = harness.container?.querySelector('[role="img"][aria-label="$XTRPC perpetual price chart"]');
  expect(img).not.toBeNull();
  expect(img?.textContent).not.toContain("No price history for $XTRPC yet.");
  expect(harness.container?.textContent).toContain("No price history for $XTRPC yet.");
});
