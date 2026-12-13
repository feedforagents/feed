// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeConfirmationDialog, type TradeConfirmationDetails } from "../src/components/TradeConfirmationDialog.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const renderClosePerp = (unrealizedPnlPct: number) => {
  const details: TradeConfirmationDetails = {
    kind: "close-perp",
    ticker: "NVDAI",
    side: "long",
    notionalPts: 300,
    leverage: 3,
    entryPrice: 100,
    markPrice: 110,
    estimatedFeePts: 1,
    unrealizedPnlPts: 30,
    unrealizedPnlPct,
  };
  harness.render(
    <TradeConfirmationDialog open onOpenChange={() => {}} onConfirm={() => {}} details={details} />,
  );
};

it("shows a non-finite close-perp PnL percent as unknown, never NaN/Infinity", () => {
  for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    renderClosePerp(value);
    const text = document.body.textContent ?? "";
    expect(text).toContain("Est. Realized PnL");
    expect(text).toContain("(—%)");
    expect(text).not.toContain("NaN");
    expect(text).not.toContain("Infinity");
  }
});

it("still formats a finite close-perp PnL percent with its sign", () => {
  renderClosePerp(12.345);
  expect(document.body.textContent ?? "").toContain("(+12.3%)");
  renderClosePerp(-5.04);
  expect(document.body.textContent ?? "").toContain("(-5.0%)");
  renderClosePerp(0);
  expect(document.body.textContent ?? "").toContain("(+0.0%)");
});
