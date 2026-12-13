// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PriceChart } from "../src/components/PriceChart.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function linePath(): string {
  return harness.container?.querySelector('path[fill="none"]')?.getAttribute("d") ?? "";
}

// Default height 160 with padY 12: top y=12, bottom y=148.
it("ignores a NaN point instead of blanking the whole chart", () => {
  harness.render(
    <PriceChart
      points={[
        { label: "a", value: 0 },
        { label: "b", value: Number.NaN },
        { label: "c", value: 1 },
      ]}
    />,
  );
  expect(linePath()).toBe("M8.0,148.0 L392.0,12.0");
  expect(harness.container?.textContent).not.toContain("NaN");
});

it("ignores an infinite point instead of collapsing finite points to the bottom", () => {
  harness.render(
    <PriceChart
      points={[
        { label: "a", value: 0.2 },
        { label: "b", value: Number.POSITIVE_INFINITY },
        { label: "c", value: 0.8 },
      ]}
    />,
  );
  expect(linePath()).toBe("M8.0,148.0 L392.0,12.0");
  expect(harness.container?.textContent).not.toContain("Infinity");
});

it("shows the empty state when every point is non-finite", () => {
  harness.render(
    <PriceChart
      points={[
        { label: "a", value: Number.NaN },
        { label: "b", value: Number.NEGATIVE_INFINITY },
      ]}
    />,
  );
  expect(harness.container?.textContent).toContain("No price history yet.");
  expect(linePath()).toBe("");
});
