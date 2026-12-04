// @vitest-environment happy-dom
import { expect, it } from "vitest";
import type { PredictionOrderInput } from "../src/components/MarketsTradingTerminal.tsx";
import { predictionPanelHarness, predictionPanelMarket } from "./prediction-order-panel.tsx";

const { container, renderPanel, setAmount, clickButton } = predictionPanelHarness();

function openBuyConfirmation(submitted: PredictionOrderInput[]): void {
  renderPanel({ balancePts: 100 }, submitted);
  setAmount("80");
  clickButton("Buy YES");
}

function openSellConfirmation(submitted: PredictionOrderInput[], yesPositionSharesAfter: number): void {
  renderPanel({ yesPositionShares: 20 }, submitted);
  clickButton("Sell");
  setAmount("15");
  clickButton("Sell YES");
  renderPanel({ market: { ...predictionPanelMarket, yesShares: 16, noShares: 16 }, yesPositionShares: yesPositionSharesAfter }, submitted);
  clickButton("Confirm Trade");
}

it("submits the confirmed buy while the pool still gives the quoted shares (spec/markets/prediction.md, \"Buying YES or NO shares requires an open non-expired market, sufficient balance, and bounded odds impact\")", () => {
  const submitted: PredictionOrderInput[] = [];
  openBuyConfirmation(submitted);

  expect(document.body.textContent).toContain("158.58");
  clickButton("Confirm Trade");

  expect(submitted).toEqual([{ marketId: "pred-rain", action: "buy", side: "YES", amountOrShares: 80 }]);
});

it("shows the live estimate in the confirmation after the pool moves while it is open (spec/markets/prediction.md, \"Buying YES or NO shares requires an open non-expired market, sufficient balance, and bounded odds impact\")", () => {
  const submitted: PredictionOrderInput[] = [];
  openBuyConfirmation(submitted);

  renderPanel({ market: { ...predictionPanelMarket, yesShares: 4000, noShares: 6000, yesOddsPct: 60 } }, submitted);

  expect(document.body.textContent).toContain("132.49");
  expect(document.body.textContent).not.toContain("158.58");
  clickButton("Confirm Trade");

  expect(submitted).toEqual([{ marketId: "pred-rain", action: "buy", side: "YES", amountOrShares: 80 }]);
});

it("does not submit a confirmed buy after the pool thins past the odds move guard while the confirmation is open (spec/markets/prediction.md, \"Buying YES or NO shares requires an open non-expired market, sufficient balance, and bounded odds impact\")", () => {
  const submitted: PredictionOrderInput[] = [];
  openBuyConfirmation(submitted);

  renderPanel({ market: { ...predictionPanelMarket, yesShares: 100, noShares: 100 } }, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([]);
  expect(container()?.textContent).toContain("max single-trade odds move guard");
  expect(container()?.textContent).toContain("Order not sent");
});

it("clears the blocked-order notice when the order inputs change (spec/markets/prediction.md, \"Buying YES or NO shares requires an open non-expired market, sufficient balance, and bounded odds impact\")", () => {
  const submitted: PredictionOrderInput[] = [];
  openBuyConfirmation(submitted);

  renderPanel({ market: { ...predictionPanelMarket, yesShares: 100, noShares: 100 } }, submitted);
  clickButton("Confirm Trade");
  expect(container()?.textContent).toContain("Order not sent");

  setAmount("5");
  clickButton("NO 50%");

  expect(submitted).toEqual([]);
  expect(container()?.textContent).not.toContain("Order not sent");
});

it("does not submit a confirmed buy after the pool moves past the odds bounds while the confirmation is open (spec/markets/prediction.md, \"Buying YES or NO shares requires an open non-expired market, sufficient balance, and bounded odds impact\")", () => {
  const submitted: PredictionOrderInput[] = [];
  openBuyConfirmation(submitted);

  renderPanel({ market: { ...predictionPanelMarket, yesShares: 20, noShares: 1000, yesOddsPct: 98 } }, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([]);
  expect(container()?.textContent).toContain("outside the allowed 2%–98% range");
});

it("does not submit a confirmed partial sell after the pool thins past the odds move guard while the confirmation is open (spec/markets/prediction.md, \"Selling shares floors gross proceeds to whole cents before charging the canonical fee\")", () => {
  const submitted: PredictionOrderInput[] = [];
  openSellConfirmation(submitted, 20);

  expect(submitted).toEqual([]);
  expect(container()?.textContent).toContain("max single-trade odds move guard");
});

it("submits a confirmed sell that becomes a full exit while the confirmation is open even past the odds move guard (spec/markets/prediction.md, \"Selling shares floors gross proceeds to whole cents before charging the canonical fee\")", () => {
  const submitted: PredictionOrderInput[] = [];
  openSellConfirmation(submitted, 15);

  expect(submitted).toEqual([{ marketId: "pred-rain", action: "sell", side: "YES", amountOrShares: 15 }]);
});
