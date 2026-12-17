// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PredictionProbabilityChart } from "../src/components/PredictionProbabilityChart.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads PredictionProbabilityChart palette and unit cased or padded as the values they name", () => {
  harness.render(<PredictionProbabilityChart data={[{ time: 1, yesPrice: 62 }]} palette={" NEUTRAL " as never} unit={" PERCENT " as never} />);
  expect(harness.container?.innerHTML).toContain("YES 62.0%");
  harness.render(<PredictionProbabilityChart data={[{ time: 1, yesPrice: 0.62 }]} palette={"sideways" as never} unit={"sideways" as never} />);
  expect(harness.container?.innerHTML).toContain("YES 62.0%");
});
