// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PredictionProbabilityChart } from "../src/components/PredictionProbabilityChart.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const now = Date.now();
const data = [{ time: now - 3600_000, yesPrice: 0.55 }, { time: now, yesPrice: 0.6 }];
it('reads PredictionProbabilityChart showHeader/showLegend/loading "false" as hidden and loaded, "true" as shown and loading', () => {
  harness.render(<PredictionProbabilityChart data={data} timeRange="1D" showHeader={"false" as never} showLegend={"false" as never} loading={"false" as never} />);
  expect(harness.container?.textContent).not.toContain("YES 60.0%");
  expect(harness.container?.textContent).not.toContain("Loading chart");
  harness.render(<PredictionProbabilityChart data={data} timeRange="1D" showHeader={" TRUE " as never} showLegend={"true" as never} loading={"true" as never} />);
  expect(harness.container?.textContent).toContain("YES 60.0%");
  expect(harness.container?.textContent).toContain("Loading chart");
  harness.render(<PredictionProbabilityChart data={data} timeRange="1D" />);
  expect(harness.container?.textContent).toContain("YES 60.0%");
  expect(harness.container?.textContent).not.toContain("Loading chart");
});
