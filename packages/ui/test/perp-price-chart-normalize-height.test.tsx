// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PerpPriceChart } from "../src/components/PerpPriceChart.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a non-finite PerpPriceChart height as the default height", () => {
  harness.render(
    <PerpPriceChart
      ticker="ABC"
      data={[]}
      currentPrice={10}
      timeRange="1D"
      onTimeRangeChange={() => {}}
      height={Number.NaN}
    />,
  );
  const html = harness.container?.innerHTML ?? "";
  expect(html).toContain("340px");
  expect(html).not.toContain("NaN");
});
