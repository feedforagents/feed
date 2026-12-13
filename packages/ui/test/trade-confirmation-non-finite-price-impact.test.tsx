// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeConfirmationDialog, type TradeConfirmationDetails } from "../src/components/TradeConfirmationDialog.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const renderBuy = (priceImpactPct: number) => {
  const details: TradeConfirmationDetails = {
    kind: "buy-prediction",
    question: "Will it rain?",
    side: "YES",
    amountPts: 80,
    estimatedShares: 160,
    avgPricePct: 50,
    priceImpactPct,
    estimatedFeePts: 1,
    estimatedPayoutPts: 160,
    estimatedRoiPct: 100,
  };
  harness.render(
    <TradeConfirmationDialog open onOpenChange={() => {}} onConfirm={() => {}} details={details} />,
  );
};

it("does not warn on a non-finite buy-prediction price impact", () => {
  for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    renderBuy(value);
    const text = document.body.textContent ?? "";
    expect(text).toContain("Price Impact");
    expect(text).not.toContain("High CPMM price impact");
  }
});

it("still warns on a finite high price impact only", () => {
  renderBuy(5.04);
  expect(document.body.textContent ?? "").toContain("High CPMM price impact (5.04%)");
  renderBuy(4.9);
  expect(document.body.textContent ?? "").not.toContain("High CPMM price impact");
});
