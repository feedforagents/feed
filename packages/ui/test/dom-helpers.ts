import { act } from "react";
import { expect } from "vitest";
import type { ExistingPerpPosition, TerminalPerpMarket } from "../src/components/MarketsTradingTerminal.tsx";
import type { reactRootHarness } from "./react-root.ts";

export const samaltPerpMarket: TerminalPerpMarket = {
  ticker: "SAMALT",
  name: "Sam Altman",
  currentPrice: 100,
  changePercent24h: 1.5,
  openInterest: 50000,
  orderLimitCents: 1_000_000,
  feeBps: 10,
  maxLeverage: 20,
  maxUserExposureCents: 100_000_000,
  maxPositionsPerUser: 50,
  priceHistory: [],
};

export function makePerpPosition(overrides: Partial<ExistingPerpPosition> = {}): ExistingPerpPosition {
  return {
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
    ...overrides,
  };
}

type Harness = ReturnType<typeof reactRootHarness>;

export function setAmount(harness: Harness, value: string): void {
  const input = harness.container?.querySelector<HTMLInputElement>("input[type='number']");
  expect(input, "amount input").not.toBeNull();
  if (!input) return;
  const descriptor = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value");
  act(() => {
    descriptor?.set?.bind(input)(value);
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
}

export function buttonByText(text: string): HTMLButtonElement | undefined {
  return [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === text);
}

export function clickButton(text: string): void {
  const button = buttonByText(text);
  expect(button, `button "${text}"`).toBeDefined();
  act(() => {
    button?.click();
  });
}
