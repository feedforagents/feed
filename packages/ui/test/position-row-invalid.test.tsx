// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PositionRow } from "../src/components/PositionRow.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderRow(leverage?: number, liquidationLabel?: string) {
  harness.render(
    <PositionRow
      position={{
        id: "p1",
        kind: "perp",
        marketLabel: "SAMALT perp",
        side: "Long",
        quantityLabel: "10",
        leverage,
        entryLabel: "$1.00",
        markLabel: "$1.10",
        pnlPts: 12,
        liquidationLabel,
      }}
    />,
  );
  return harness.container?.textContent ?? "";
}

it("hides a negative or non-finite leverage badge", () => {
  expect(renderRow(-5)).not.toContain("-5x");
  expect(renderRow(Number.POSITIVE_INFINITY)).not.toContain("Infinityx");
  expect(renderRow(Number.NaN)).not.toContain("NaNx");
});

it("treats a blank liquidation label as absent", () => {
  expect(renderRow(5, "   ")).not.toContain("Liq");
});

it("still shows a real leverage and liquidation label unchanged", () => {
  const text = renderRow(5, "$0.80");
  expect(text).toContain("5x");
  expect(text).toContain("Liq $0.80");
});
