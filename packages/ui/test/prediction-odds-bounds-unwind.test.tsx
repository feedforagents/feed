// @vitest-environment happy-dom
import { expect, it } from "vitest";
import type { PredictionOrderInput, TerminalPredictionMarket } from "../src/components/MarketsTradingTerminal.tsx";
import { predictionPanelHarness, predictionPanelMarket } from "./prediction-order-panel.tsx";

const { container, renderPanel, setAmount, buttonByText, clickButton } = predictionPanelHarness();

const extremeMarket: TerminalPredictionMarket = {
  ...predictionPanelMarket,
  id: "pred-extreme",
  question: "Will the long shot land?",
  yesOddsPct: 1,
  yesShares: 9900,
  noShares: 100,
};

it('allows a buy that unwinds extreme odds back toward the 2%-98% band (spec/markets/prediction.md, "Story: Open and trade a prediction market")', () => {
  const submitted: PredictionOrderInput[] = [];
  renderPanel({ market: extremeMarket }, submitted);
  setAmount("10");

  expect(container()?.textContent).not.toContain("outside the allowed 2%–98% range");
  expect(buttonByText("Buy YES")?.disabled).toBe(false);

  clickButton("Buy YES");
  clickButton("Confirm Trade");
  expect(submitted).toEqual([{ marketId: "pred-extreme", action: "buy", side: "YES", amountOrShares: 10 }]);
});

it('still blocks a buy that pushes extreme odds further outside the 2%-98% band (spec/markets/prediction.md, "Story: Open and trade a prediction market")', () => {
  const submitted: PredictionOrderInput[] = [];
  renderPanel({ market: extremeMarket }, submitted);
  clickButton("NO 99%");
  setAmount("1");

  expect(container()?.textContent).toContain("outside the allowed 2%–98% range");
  expect(buttonByText("Buy NO")?.disabled).toBe(true);
  expect(submitted).toEqual([]);
});

it('labels YES and NO odds that sum to 100% at a rounding boundary (spec/markets/prediction.md, "Story: Open and trade a prediction market")', () => {
  const submitted: PredictionOrderInput[] = [];
  renderPanel({ market: { ...predictionPanelMarket, yesOddsPct: 50.5 } }, submitted);

  expect(container()?.textContent).toContain("YES 51%");
  expect(container()?.textContent).toContain("NO 49%");
  expect(container()?.textContent).not.toContain("NO 50%");
});
