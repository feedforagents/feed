// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PredictionProbabilityChart } from "../src/components/PredictionProbabilityChart.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a non-finite PredictionProbabilityChart height as the default height", () => {
  harness.render(<PredictionProbabilityChart data={[]} height={Number.NaN} />);
  const html = harness.container?.innerHTML ?? "";
  expect(html).toContain("340px");
  expect(html).not.toContain("NaN");
});
