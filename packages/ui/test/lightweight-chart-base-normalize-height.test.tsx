// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LightweightChartBase } from "../src/components/LightweightChartBase.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a non-finite LightweightChartBase height as the default height", () => {
  harness.render(<LightweightChartBase series={[]} height={Number.NaN} />);
  const html = harness.container?.innerHTML ?? "";
  expect(html).toContain("320px");
  expect(html).not.toContain("NaN");
});
