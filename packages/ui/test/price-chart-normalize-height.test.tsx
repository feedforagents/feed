// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PriceChart } from "../src/components/PriceChart.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a non-finite PriceChart height as the default height", () => {
  harness.render(
    <PriceChart
      points={[
        { label: "a", value: 1 },
        { label: "b", value: 2 },
      ]}
      height={Number.NaN}
    />,
  );
  const svg = harness.container?.querySelector("svg");
  expect(svg?.getAttribute("viewBox")).toBe("0 0 400 160");
  expect(harness.container?.innerHTML ?? "").not.toContain("NaN");
});
