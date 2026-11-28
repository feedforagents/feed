// @vitest-environment happy-dom
import { act } from "react";
import { expect, it } from "vitest";
import {
  PredictionOrderPanel,
  type PredictionOrderInput,
  type TerminalPredictionMarket,
} from "../src/components/MarketsTradingTerminal.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const container = () => harness.container;

const extremeMarket: TerminalPredictionMarket = {
  id: "pred-extreme",
  question: "Will the long shot land?",
  yesOddsPct: 1,
  yesShares: 9900,
  noShares: 100,
  liquidityPts: 10000,
  endsAtLabel: "2d 4h",
  feeBps: 10,
  maxOddsMoveBps: 2000,
  status: "active",
  probabilityHistory: [],
};

function renderPanel(submitted: PredictionOrderInput[]): void {
  harness.render(
    <PredictionOrderPanel
      market={extremeMarket}
      balancePts={100}
      yesPositionShares={0}
      noPositionShares={0}
      onSubmitOrder={(order) => {
        submitted.push(order);
      }}
    />,
  );
}

function setAmount(value: string): void {
  const input = container()?.querySelector<HTMLInputElement>("input[type='number']");
  expect(input, "amount input").not.toBeNull();
  if (!input) return;
  const descriptor = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value");
  act(() => {
    descriptor?.set?.bind(input)(value);
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
}

function buttonByText(text: string): HTMLButtonElement | undefined {
  return [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === text);
}

function clickButton(text: string): void {
  const button = buttonByText(text);
  expect(button, `button "${text}"`).toBeDefined();
  act(() => {
    button?.click();
  });
}

it('allows a buy that unwinds extreme odds back toward the 2%-98% band (spec/markets/prediction.md, "Story: Open and trade a prediction market")', () => {
  const submitted: PredictionOrderInput[] = [];
  renderPanel(submitted);
  setAmount("10");

  expect(container()?.textContent).not.toContain("outside the allowed 2%–98% range");
  expect(buttonByText("Buy YES")?.disabled).toBe(false);

  clickButton("Buy YES");
  clickButton("Confirm Trade");
  expect(submitted).toEqual([{ marketId: "pred-extreme", action: "buy", side: "YES", amountOrShares: 10 }]);
});

it('still blocks a buy that pushes extreme odds further outside the 2%-98% band (spec/markets/prediction.md, "Story: Open and trade a prediction market")', () => {
  const submitted: PredictionOrderInput[] = [];
  renderPanel(submitted);
  clickButton("NO 99%");
  setAmount("1");

  expect(container()?.textContent).toContain("outside the allowed 2%–98% range");
  expect(buttonByText("Buy NO")?.disabled).toBe(true);
  expect(submitted).toEqual([]);
});
