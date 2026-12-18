// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PriceChart } from "../src/components/PriceChart.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a blank PriceChart ariaLabel reads as the default and a blank title shows no heading", () => {
  harness.render(<PriceChart points={[]} title="  " ariaLabel="  " />);
  expect(harness.container?.querySelector("figure")?.getAttribute("aria-label")).toBe("Price chart");
  expect(harness.container?.querySelector("figcaption")).toBeNull();
});
