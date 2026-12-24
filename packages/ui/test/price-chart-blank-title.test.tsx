// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PriceChart } from "../src/components/PriceChart.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a blank PriceChart title reads as absent so no empty caption renders", () => {
  harness.render(
    <PriceChart
      title="  "
      ariaLabel="Prices"
      points={[
        { label: "Mon", value: 1 },
        { label: "Tue", value: 2 },
      ]}
    />,
  );
  expect(harness.container?.querySelector("figcaption")).toBeNull();
  expect(harness.container?.textContent).toContain("Prices");
});
