// @vitest-environment happy-dom
import { act } from "react";
import { expect, it } from "vitest";
import {
  PerpOrderPanel,
  type ExistingPerpPosition,
  type TerminalPerpMarket,
} from "../src/components/MarketsTradingTerminal.tsx";
import { reactRootHarness } from "./react-root.ts";

const market: TerminalPerpMarket = {
  ticker: "SAMALT",
  name: "Sam Altman",
  currentPrice: 90,
  indexPrice: 90,
  changePercent24h: -10,
  volume24h: 1000,
  openInterest: 5000,
  fundingRatePct: 0,
  maxLeverage: 20,
  feeBps: 10,
  priceHistory: [],
};

const longPosition: ExistingPerpPosition = {
  id: "pos-1",
  ticker: "SAMALT",
  side: "long",
  notionalPts: 100,
  marginPts: 20,
  leverage: 5,
  entryPrice: 100,
  markPrice: 90,
  liquidationPrice: 82.5,
  unrealizedPnlPts: -10,
  unrealizedPnlPct: -50,
};

const harness = reactRootHarness();

function renderPanel(): void {
  harness.render(
    <PerpOrderPanel
      market={market}
      balancePts={100}
      existingPosition={longPosition}
      onOpenPerp={() => undefined}
      onRebalancePerp={() => undefined}
      onClosePerp={() => undefined}
    />,
  );
}

function setAmount(value: string): void {
  const input = harness.container?.querySelector<HTMLInputElement>("input[type='number']");
  expect(input, "amount input").not.toBeNull();
  if (!input) return;
  const descriptor = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value");
  act(() => {
    descriptor?.set?.bind(input)(value);
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
}

function clickButton(text: string): void {
  const button = [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === text);
  expect(button, `button "${text}"`).toBeDefined();
  if (!button) return;
  act(() => {
    button.click();
  });
}

it("keeps the entry-based liquidation price when confirming a partial reduce (spec/markets/spotPerp.md, \"A position whose mark-price equity breaches maintenance margin is liquidated\")", () => {
  renderPanel();
  clickButton("Reduce");
  setAmount("50");
  clickButton("Reduce LONG");

  expect(document.body.textContent).toContain("Est. Liquidation");
  expect(document.body.textContent).toContain("82.50 pts");
  expect(document.body.textContent).not.toContain("74.25 pts");
});

it("blends the entry price when confirming an add to a position in drawdown (spec/markets/spotPerp.md, \"A position whose mark-price equity breaches maintenance margin is liquidated\")", () => {
  renderPanel();
  setAmount("20");
  clickButton("Add to LONG");

  expect(document.body.textContent).toContain("Est. Liquidation");
  expect(document.body.textContent).toContain("78.16 pts");
  expect(document.body.textContent).not.toContain("74.25 pts");
});
