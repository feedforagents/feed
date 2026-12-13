// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeConfirmationDialog, type TradeConfirmationDetails } from "../src/components/TradeConfirmationDialog.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const renderSell = (value: number) => {
  const details: TradeConfirmationDetails = {
    kind: "sell-prediction",
    question: "Will it rain?",
    side: "YES",
    shares: value,
    avgPricePct: value,
    grossProceedsPts: 80,
    estimatedFeePts: 1,
    netProceedsPts: 79,
  };
  harness.render(
    <TradeConfirmationDialog open onOpenChange={() => {}} onConfirm={() => {}} details={details} />,
  );
};

it("shows non-finite sell-prediction shares/avg price as unknown, never NaN/Infinity", () => {
  for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    renderSell(value);
    const text = document.body.textContent ?? "";
    expect(text).toContain("Shares");
    expect(text).toContain("—");
    expect(text).toContain("—%");
    expect(text).not.toContain("NaN");
    expect(text).not.toContain("Infinity");
  }
});

it("still formats finite sell-prediction shares/avg price", () => {
  renderSell(12.345);
  const text = document.body.textContent ?? "";
  expect(text).toContain("12.35");
  expect(text).toContain("12.3%");
});
