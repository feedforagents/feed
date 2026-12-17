// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PerpPriceChart } from "../src/components/PerpPriceChart.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const data = [{ time: 1, price: 10 }, { time: 2, price: 12 }];
it("reads PerpPriceChart timeRange cased or padded as the range it names", () => {
  harness.render(<PerpPriceChart ticker="SAMALT" data={data} currentPrice={12} timeRange={" 1d " as never} onTimeRangeChange={() => {}} />);
  expect(harness.container?.innerHTML).toContain("(1D)");
  harness.render(<PerpPriceChart ticker="SAMALT" data={data} currentPrice={12} timeRange={"sideways" as never} onTimeRangeChange={() => {}} />);
  expect(harness.container?.innerHTML).toContain("(ALL)");
});
