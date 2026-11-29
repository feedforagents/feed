// @vitest-environment happy-dom
import { act } from "react";
import { expect, it } from "vitest";
import {
  MarketsTradingTerminal,
  type ExistingPerpPosition,
  type TerminalPerpMarket,
} from "../src/components/MarketsTradingTerminal.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const market: TerminalPerpMarket = {
  ticker: "SAMALT",
  name: "SamAlt",
  currentPrice: 120,
  indexPrice: 119,
  changePercent24h: 2.5,
  volume24h: 10000,
  openInterest: 50000,
  fundingRatePct: 0.01,
  maxLeverage: 20,
  feeBps: 10,
  priceHistory: [],
};

const position: ExistingPerpPosition = {
  id: "pos-1",
  ticker: "SAMALT",
  side: "long",
  notionalPts: 100,
  marginPts: 20,
  leverage: 5,
  entryPrice: 100,
  markPrice: 120,
  liquidationPrice: 82,
  unrealizedPnlPts: 20,
  unrealizedPnlPct: 100,
};

function renderTerminal(closed: string[], positions: readonly ExistingPerpPosition[] = [position]): void {
  harness.render(
    <MarketsTradingTerminal
      market={{ kind: "perp", data: market }}
      balancePts={100}
      perpPositions={positions}
      onClosePerp={(id) => {
        closed.push(id);
      }}
    />,
  );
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

it('asks for confirmation before a positions-list close executes (spec/markets/spotPerp.md, "Closing a perp settles equity and canonical fees at mark price without touching spot")', () => {
  const closed: string[] = [];
  renderTerminal(closed);
  clickButton("Close Position");

  expect(closed).toEqual([]);
  expect(buttonByText("Confirm Trade")).toBeDefined();

  clickButton("Confirm Trade");

  expect(closed).toEqual(["pos-1"]);
});

it('does not close when the positions-list confirmation is cancelled (spec/markets/spotPerp.md, "Closing a perp settles equity and canonical fees at mark price without touching spot")', () => {
  const closed: string[] = [];
  renderTerminal(closed);
  clickButton("Close Position");
  clickButton("Cancel");

  expect(closed).toEqual([]);
});

it('does not close a position that left the list while its confirmation was open (spec/markets/spotPerp.md, "Closing a perp settles equity and canonical fees at mark price without touching spot")', () => {
  const closed: string[] = [];
  const other: ExistingPerpPosition = { ...position, id: "pos-2", ticker: "OTHER" };
  renderTerminal(closed, [position, other]);
  clickButton("Close Position");

  renderTerminal(closed, [other]);
  clickButton("Confirm Trade");

  expect(closed).toEqual([]);
});
