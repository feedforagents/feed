// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeConfirmationDialog } from "../src/components/TradeConfirmationDialog.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads TradeConfirmationDialog details kind/side/action cased or padded as the trade they name', () => {
  const buy = { kind: " BUY-PREDICTION ", question: "Will it rain?", side: " no ", amountPts: 6, estimatedShares: 10, avgPricePct: 60, priceImpactPct: 1, estimatedFeePts: 0.1, estimatedPayoutPts: 10, estimatedRoiPct: 60 } as never;
  harness.render(<TradeConfirmationDialog open onOpenChange={() => {}} onConfirm={() => {}} details={buy} />);
  expect(document.body.textContent).toContain("Confirm Buy NO");
  const flip = { kind: "rebalance-perp", action: " FLIP ", ticker: "FEED", currentSide: " LONG ", nextSide: " Short ", currentNotionalPts: 10, deltaNotionalPts: 10, resultingNotionalPts: 10, leverage: 2, entryPrice: 1, estimatedFeePts: 0.1, totalRequiredPts: 5 } as never;
  harness.render(<TradeConfirmationDialog open onOpenChange={() => {}} onConfirm={() => {}} details={flip} />);
  expect(document.body.textContent).toContain("Confirm Flip $FEED");
});
