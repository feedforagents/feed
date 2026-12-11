// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PositionRow, type PositionRowData } from "../src/components/PositionRow.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const position = (pnlPts: number): PositionRowData => ({
  id: "pos-1",
  kind: "perp",
  marketLabel: "$SAMALT Perpetual",
  side: "Long",
  quantityLabel: "200 pts",
  entryLabel: "99.50 pts",
  markLabel: "99.50 pts",
  pnlPts,
});

const pnlSpan = () =>
  [...(harness.container?.querySelectorAll("span") ?? [])].find(
    (span) => span.textContent?.endsWith(" pts") && span.className.includes("font-semibold"),
  );

it("shows a sub-cent loss as the same zero as a flat position, not a red zero", () => {
  harness.render(<PositionRow position={position(-0.004)} />);
  expect(pnlSpan()?.textContent).toBe("0 pts");
  expect(pnlSpan()?.className).toContain("text-ok");
  expect(pnlSpan()?.className).not.toContain("text-destructive");
});

it("still shows a loss that rounds to a cent as negative", () => {
  harness.render(<PositionRow position={position(-0.006)} />);
  expect(pnlSpan()?.textContent).toBe("-0.01 pts");
  expect(pnlSpan()?.className).toContain("text-destructive");
});
