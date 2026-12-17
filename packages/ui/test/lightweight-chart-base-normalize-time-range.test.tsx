// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TimeRangeSelector } from "../src/components/LightweightChartBase.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a chart time range cased or padded as the range it names", () => {
  harness.render(<TimeRangeSelector value={" 1d " as never} onChange={() => {}} />);
  expect(harness.container?.innerHTML).toContain('aria-pressed="true"');
  expect(harness.container?.innerHTML).toContain(">1D<");
});
