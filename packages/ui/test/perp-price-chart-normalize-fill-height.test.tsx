// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PerpPriceChart } from "../src/components/PerpPriceChart.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const now = Date.now();
const data = [{ time: now - 3600_000, price: 92 }, { time: now, price: 100 }];
const fills = () => (harness.container?.innerHTML ?? "").includes("h-full min-h-0");
it('reads PerpPriceChart fillHeight "false" as fixed-height and "true" as filling', () => {
  harness.render(<PerpPriceChart ticker="XTRPC" data={data} currentPrice={100} timeRange="1D" onTimeRangeChange={() => {}} fillHeight={"false" as never} />);
  expect(fills()).toBe(false);
  harness.render(<PerpPriceChart ticker="XTRPC" data={data} currentPrice={100} timeRange="1D" onTimeRangeChange={() => {}} fillHeight={" TRUE " as never} />);
  expect(fills()).toBe(true);
  harness.render(<PerpPriceChart ticker="XTRPC" data={data} currentPrice={100} timeRange="1D" onTimeRangeChange={() => {}} />);
  expect(fills()).toBe(false);
});
