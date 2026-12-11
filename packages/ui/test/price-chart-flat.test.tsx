// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PriceChart } from "../src/components/PriceChart.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function lineYs(): number[] {
  const d = harness.container?.querySelector('path[fill="none"]')?.getAttribute("d") ?? "";
  return [...d.matchAll(/[ML][\d.]+,([\d.]+)/g)].map((match) => Number(match[1]));
}

// Default height 160 with padY 12: top y=12, middle y=80, bottom y=148.
it("draws a flat series through the middle of the chart, not along the bottom", () => {
  harness.render(
    <PriceChart
      points={[
        { label: "a", value: 0.5 },
        { label: "b", value: 0.5 },
        { label: "c", value: 0.5 },
      ]}
    />,
  );
  expect(lineYs()).toEqual([80, 80, 80]);
});

it("centers a single point vertically", () => {
  harness.render(<PriceChart points={[{ label: "a", value: 0.5 }]} />);
  expect(harness.container?.querySelector("circle")?.getAttribute("cy")).toBe("80");
});

it("still spans the full height for a moving series", () => {
  harness.render(
    <PriceChart
      points={[
        { label: "a", value: 0 },
        { label: "b", value: 1 },
      ]}
    />,
  );
  expect(lineYs()).toEqual([148, 12]);
});
