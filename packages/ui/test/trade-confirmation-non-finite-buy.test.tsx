// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeConfirmationDialog, type TradeConfirmationDetails } from "../src/components/TradeConfirmationDialog.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const renderBuy = (value: number) => {
  const details: TradeConfirmationDetails = {
    kind: "buy-prediction",
    question: "Will it rain?",
    side: "YES",
    amountPts: 80,
    estimatedShares: value,
    avgPricePct: value,
    priceImpactPct: value,
    estimatedFeePts: 1,
    estimatedPayoutPts: 160,
    estimatedRoiPct: value,
  };
  harness.render(
    <TradeConfirmationDialog open onOpenChange={() => {}} onConfirm={() => {}} details={details} />,
  );
};

it("shows non-finite buy-prediction estimates as unknown, never NaN/Infinity", () => {
  for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    renderBuy(value);
    const text = document.body.textContent ?? "";
    expect(text).toContain("Est. Shares");
    expect(text).toContain("—");
    expect(text).toContain("—%");
    expect(text).not.toContain("NaN");
    expect(text).not.toContain("Infinity");
  }
});

it("still formats finite buy-prediction estimates", () => {
  renderBuy(12.345);
  const text = document.body.textContent ?? "";
  expect(text).toContain("12.35");
  expect(text).toContain("12.3%");
  expect(text).toContain("12.35%");
  expect(text).toContain("(+12.3%)");
});
