// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PredictionProbabilityChart } from "../src/components/PredictionProbabilityChart.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const now = Date.now();
const data = [{ time: now - 3600_000, yesPrice: 0.4 }, { time: now, yesPrice: 0.6 }];
const fills = () => (harness.container?.innerHTML ?? "").includes("h-full min-h-0");
it('reads PredictionProbabilityChart fillHeight "false" as fixed-height and "true" as filling', () => {
  harness.render(<PredictionProbabilityChart data={data} showPriceScale={"false" as never} showTimeScale={"false" as never} fillHeight={"false" as never} />);
  expect(fills()).toBe(false);
  harness.render(<PredictionProbabilityChart data={data} fillHeight={" TRUE " as never} />);
  expect(fills()).toBe(true);
  harness.render(<PredictionProbabilityChart data={data} />);
  expect(fills()).toBe(false);
});
