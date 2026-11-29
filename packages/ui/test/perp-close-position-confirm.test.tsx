// @vitest-environment happy-dom
import { act } from "react";
import { expect, it } from "vitest";
import {
  PerpOrderPanel,
  type ExistingPerpPosition,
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

function position(overrides: Partial<ExistingPerpPosition>): ExistingPerpPosition {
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

function renderPanel(
  existingPosition: ExistingPerpPosition,
  submitted: PerpRebalanceOrderInput[],
  closed: string[],
): void {
  harness.render(
    <PerpOrderPanel
      market={market}
      balancePts={100}
      existingPosition={existingPosition}
      onOpenPerp={() => {}}
      onRebalancePerp={(order) => {
        submitted.push(order);
      }}
      onClosePerp={(positionId) => {
        closed.push(positionId);
      }}
    />,
  );
}

function openCloseConfirmation(submitted: PerpRebalanceOrderInput[], closed: string[]): void {
  renderPanel(position({}), submitted, closed);
  clickButton("Close");
  clickButton("Close LONG $SAMALT");
}

it("closes the confirmed position while it is still the live position (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  openCloseConfirmation(submitted, closed);

  renderPanel(position({ markPrice: 101, unrealizedPnlPts: 2.5, unrealizedPnlPct: 5 }), submitted, closed);
  clickButton("Confirm Trade");

  expect(closed).toEqual(["pos-1"]);
  expect(submitted).toEqual([]);
});

it("does not close a replacement position after the confirmed position is replaced while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  openCloseConfirmation(submitted, closed);

  renderPanel(position({ id: "pos-2", side: "short", notionalPts: 100, marginPts: 20 }), submitted, closed);
  clickButton("Confirm Trade");

  expect(closed).toEqual([]);
  expect(submitted).toEqual([]);
});

it("does not close after the confirmed position grows while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  openCloseConfirmation(submitted, closed);

  renderPanel(position({ notionalPts: 400, marginPts: 80 }), submitted, closed);
  clickButton("Confirm Trade");

  expect(closed).toEqual([]);
  expect(submitted).toEqual([]);
});

it("does not flip after the position side changes while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  renderPanel(position({}), submitted, closed);
  clickButton("Flip");
  clickButton("Flip to SHORT 5x");

  renderPanel(position({ side: "short" }), submitted, closed);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([]);
  expect(closed).toEqual([]);
});
