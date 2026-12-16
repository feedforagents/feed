// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TimeRangeSelector } from "../src/components/LightweightChartBase.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads TimeRangeSelector disabled "false" as clickable', () => {
  harness.render(<TimeRangeSelector value="1D" onChange={() => {}} disabled={"false" as never} />);
  const buttons = harness.container?.querySelectorAll("button");
  expect(buttons?.length).toBeGreaterThan(0);
  buttons?.forEach((b) => expect(b.disabled).toBe(false));
  harness.render(<TimeRangeSelector value="1D" onChange={() => {}} disabled={"true" as never} />);
  harness.container?.querySelectorAll("button").forEach((b) => expect(b.disabled).toBe(true));
});
