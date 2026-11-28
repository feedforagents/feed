// @vitest-environment happy-dom
import { act } from "react";
import { expect, it } from "vitest";
import {
  PerpOrderPanel,
  type ExistingPerpPosition,
  type PerpOpenOrderInput,
  type PerpRebalanceOrderInput,
  type TerminalPerpMarket,
} from "../src/components/MarketsTradingTerminal.tsx";
import { reactRootHarness } from "./react-root.ts";

const market: TerminalPerpMarket = {
  ticker: "SAMALT",
  name: "Sam Altman",
  currentPrice: 100,
  changePercent24h: 1.5,
  openInterest: 50000,
  feeBps: 10,
  maxLeverage: 20,
  priceHistory: [],
};

const harness = reactRootHarness();
const container = () => harness.container;

function renderPanel(balancePts: number, submitted: PerpOpenOrderInput[]): void {
  harness.render(
    <PerpOrderPanel
      market={market}
      balancePts={balancePts}
      onOpenPerp={(order) => {
        submitted.push(order);
      }}
    />,
  );
}

function setMargin(value: string): void {
  const input = container()?.querySelector<HTMLInputElement>("input[type='number']");
  expect(input, "margin input").not.toBeNull();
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

it("does not submit a confirmed perp open after the balance drops below the required margin and fee while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPanel(100, submitted);
  setMargin("80");
  clickButton("Open Long 5x");

  renderPanel(50, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([]);
  expect(container()?.textContent).toContain("Insufficient balance");
});

it("submits the confirmed perp open while the balance still covers the required margin and fee (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPanel(100, submitted);
  setMargin("80");
  clickButton("Open Long 5x");
  clickButton("Confirm Trade");

  expect(submitted).toEqual([{ ticker: "SAMALT", side: "long", marginPts: 80, notionalPts: 400, leverage: 5 }]);
});

const existingPosition: ExistingPerpPosition = {
  id: "pos-1",
  ticker: "SAMALT",
  side: "long",
  notionalPts: 250,
  marginPts: 50,
  leverage: 5,
  entryPrice: 100,
  markPrice: 100,
  liquidationPrice: 82.5,
  unrealizedPnlPts: 0,
  unrealizedPnlPct: 0,
};

function renderRebalancePanel(balancePts: number, submitted: PerpRebalanceOrderInput[]): void {
  harness.render(
    <PerpOrderPanel
      market={market}
      balancePts={balancePts}
      existingPosition={existingPosition}
      onOpenPerp={() => {}}
      onRebalancePerp={(order) => {
        submitted.push(order);
      }}
    />,
  );
}

it("does not submit a confirmed perp add after the balance drops below the required margin and fee while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  renderRebalancePanel(100, submitted);
  setMargin("80");
  clickButton("Add to LONG");

  renderRebalancePanel(50, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([]);
  expect(container()?.textContent).toContain("Insufficient available balance");
});

it("submits the confirmed perp add while the balance still covers the required margin and fee (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  renderRebalancePanel(100, submitted);
  setMargin("80");
  clickButton("Add to LONG");
  clickButton("Confirm Trade");

  expect(submitted).toHaveLength(1);
  expect(submitted[0]?.marginPts).toBe(80);
});
