// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeConfirmationDialog, type TradeConfirmationDetails } from "../src/components/TradeConfirmationDialog.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const renderRebalancePerp = (liquidationDistancePct: number) => {
  const details: TradeConfirmationDetails = {
    kind: "rebalance-perp",
    action: "add",
    ticker: "NVDAI",
    currentSide: "long",
    nextSide: "long",
    currentNotionalPts: 300,
    deltaNotionalPts: 100,
    resultingNotionalPts: 400,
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

it("does not warn about a non-finite rebalance-perp liquidation distance", () => {
  for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    renderRebalancePerp(value);
    const text = document.body.textContent ?? "";
    expect(text).toContain("Est. Liquidation");
    expect(text).not.toContain("Resulting liquidation distance is tight");
    expect(text).not.toContain("NaN");
    expect(text).not.toContain("Infinity");
  }
});

it("still warns when a finite rebalance-perp liquidation distance is tight", () => {
  renderRebalancePerp(5.04);
  expect(document.body.textContent ?? "").toContain(
    "Resulting liquidation distance is tight (5.0%).",
  );
  renderRebalancePerp(15);
  expect(document.body.textContent ?? "").not.toContain(
    "Resulting liquidation distance is tight",
  );
});
