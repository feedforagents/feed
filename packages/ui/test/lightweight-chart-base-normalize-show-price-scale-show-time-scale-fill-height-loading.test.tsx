// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LightweightChartBase } from "../src/components/LightweightChartBase.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads LightweightChartBase loading/fillHeight "false" as loaded and fixed-height, "true" as busy', () => {
  harness.render(<LightweightChartBase series={[]} loading={"false" as never} fillHeight={"false" as never} showPriceScale={"false" as never} showTimeScale={"false" as never} />);
  expect(harness.container?.textContent).toContain("No chart data available.");
  expect(harness.container?.textContent).not.toContain("Loading chart");
  expect(harness.container?.querySelector("[aria-busy='true']")).toBeNull();
  harness.render(<LightweightChartBase series={[]} loading={" TRUE " as never} />);
  expect(harness.container?.textContent).toContain("Loading chart");
  expect(harness.container?.querySelector("[aria-busy='true']")).not.toBeNull();
  harness.render(<LightweightChartBase series={[]} />);
  expect(harness.container?.textContent).toContain("No chart data available.");
});
