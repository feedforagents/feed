// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PerpPriceChart } from "../src/components/PerpPriceChart.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const now = Date.now();
const data = [{ time: now - 3600_000, price: 92 }, { time: now, price: 100 }];
it('reads PerpPriceChart showHeader/loading "false" as headerless and loaded, "true" as shown and loading', () => {
  harness.render(<PerpPriceChart ticker="XTRPC" data={data} currentPrice={100} timeRange="1D" onTimeRangeChange={() => {}} showHeader={"false" as never} loading={"false" as never} />);
  expect(harness.container?.textContent).not.toContain("100 pts");
  expect(harness.container?.textContent).not.toContain("Loading chart");
  harness.render(<PerpPriceChart ticker="XTRPC" data={data} currentPrice={100} timeRange="1D" onTimeRangeChange={() => {}} showHeader={" TRUE " as never} loading={"true" as never} />);
  expect(harness.container?.textContent).toContain("100 pts");
  expect(harness.container?.textContent).toContain("Loading chart");
  harness.render(<PerpPriceChart ticker="XTRPC" data={data} currentPrice={100} timeRange="1D" onTimeRangeChange={() => {}} />);
  expect(harness.container?.textContent).toContain("100 pts");
  expect(harness.container?.textContent).not.toContain("Loading chart");
});
