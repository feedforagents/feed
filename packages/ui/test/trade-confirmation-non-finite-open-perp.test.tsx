// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeConfirmationDialog, type TradeConfirmationDetails } from "../src/components/TradeConfirmationDialog.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const renderOpenPerp = (liquidationDistancePct: number) => {
  const details: TradeConfirmationDetails = {
    kind: "open-perp",
    ticker: "NVDAI",
    side: "long",
    marginPts: 100,
    notionalPts: 300,
    leverage: 3,
    entryPrice: 100,
    estimatedFeePts: 1,
    totalRequiredPts: 101,
    liquidationPrice: 70,
    liquidationDistancePct,
  };
  harness.render(
    <TradeConfirmationDialog open onOpenChange={() => {}} onConfirm={() => {}} details={details} />,
  );
};

it("shows a non-finite open-perp liquidation distance as unknown, never NaN/Infinity", () => {
  for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    renderOpenPerp(value);
    const text = document.body.textContent ?? "";
    expect(text).toContain("Est. Liquidation");
    expect(text).toContain("(—%)");
    expect(text).not.toContain("NaN");
    expect(text).not.toContain("Infinity");
    expect(text).not.toContain("Liquidation price is only");
  }
});

it("still formats a finite open-perp liquidation distance and its tight warning", () => {
  renderOpenPerp(12.345);
  expect(document.body.textContent ?? "").toContain("(12.3%)");
  renderOpenPerp(5.04);
  const text = document.body.textContent ?? "";
  expect(text).toContain("(5.0%)");
  expect(text).toContain("Liquidation price is only 5.0% from entry.");
});
