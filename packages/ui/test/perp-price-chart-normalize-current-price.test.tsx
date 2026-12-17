// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PerpPriceChart } from "../src/components/PerpPriceChart.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a non-finite PerpPriceChart currentPrice as zero", () => {
  harness.render(
    <PerpPriceChart
      ticker="ABC"
      data={[]}
      currentPrice={Number.NaN}
      timeRange="1D"
      onTimeRangeChange={() => {}}
      formatPrice={(value) => `${value} pts`}
    />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("0 pts");
  expect(text).not.toContain("NaN");
});
