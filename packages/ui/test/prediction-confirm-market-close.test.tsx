// @vitest-environment happy-dom
import { expect, it } from "vitest";
import type { PredictionOrderInput } from "../src/components/MarketsTradingTerminal.tsx";
import { predictionPanelHarness } from "./prediction-order-panel.tsx";

const { container, renderPanel, setAmount, buttonByText, clickButton } = predictionPanelHarness();

it("closes a buy confirmation without submitting when the market expires while it is open (spec/markets/prediction.md, \"Resolved, cancelled, held, and expired markets allow no trades, and duplicate resolution pays nothing extra\")", () => {
  const submitted: PredictionOrderInput[] = [];
  renderPanel({ balancePts: 100 }, submitted);
  setAmount("80");
  clickButton("Buy YES");

  renderPanel({ balancePts: 100, marketStatus: "expired" }, submitted);

  expect(buttonByText("Confirm Trade")).toBeUndefined();
  expect(submitted).toEqual([]);
  expect(container()?.textContent).toContain("Trading Closed");
});

it("closes a sell confirmation without submitting when the market resolves while it is open (spec/markets/prediction.md, \"Resolved, cancelled, held, and expired markets allow no trades, and duplicate resolution pays nothing extra\")", () => {
  const submitted: PredictionOrderInput[] = [];
  renderPanel({ yesPositionShares: 20 }, submitted);
  clickButton("Sell");
  setAmount("15");
  clickButton("Sell YES");

  renderPanel({ yesPositionShares: 20, marketStatus: "resolved", resolvedOutcome: "yes" }, submitted);

  expect(buttonByText("Confirm Trade")).toBeUndefined();
  expect(submitted).toEqual([]);
  expect(container()?.textContent).toContain("Market Resolved: YES");
});

it("keeps a buy confirmation submittable while the market stays open (spec/markets/prediction.md, \"Buying YES or NO shares requires an open non-expired market, sufficient balance, and bounded odds impact\")", () => {
  const submitted: PredictionOrderInput[] = [];
  renderPanel({ balancePts: 100 }, submitted);
  setAmount("80");
  clickButton("Buy YES");

  renderPanel({ balancePts: 100, marketStatus: "active" }, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([{ marketId: "pred-rain", action: "buy", side: "YES", amountOrShares: 80 }]);
});
