// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeConfirmationDialog } from "../src/components/TradeConfirmationDialog.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const details = { kind: "buy-prediction", question: "Will it rain?", side: "YES", amountPts: 6, estimatedShares: 10, avgPricePct: 60, priceImpactPct: 1, estimatedFeePts: 0.1, estimatedPayoutPts: 10, estimatedRoiPct: 60 } as never;
const confirmBtn = () => [...document.body.querySelectorAll("button")].find((b) => /Confirm Trade|Submitting/.test(b.textContent ?? "")) as HTMLButtonElement | undefined;
it('reads TradeConfirmationDialog open/submitting "false" as closed/confirmable and "true" as open/blocked', () => {
  harness.render(<TradeConfirmationDialog open={"false" as never} onOpenChange={() => {}} onConfirm={() => {}} details={details} submitting={"false" as never} />);
  expect(confirmBtn()).toBeUndefined();
  harness.render(<TradeConfirmationDialog open={" TRUE " as never} onOpenChange={() => {}} onConfirm={() => {}} details={details} submitting={"false" as never} />);
  expect(confirmBtn()?.disabled).toBe(false); expect(confirmBtn()?.textContent).toContain("Confirm Trade");
  harness.render(<TradeConfirmationDialog open={true} onOpenChange={() => {}} onConfirm={() => {}} details={details} submitting={" TRUE " as never} />);
  expect(confirmBtn()?.disabled).toBe(true);
});
