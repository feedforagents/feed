// @vitest-environment happy-dom
import { expect, it } from "vitest";
import {
  MarketsTradingTerminal,
  PerpOrderPanel,
  type ExistingPerpPosition,
  type TerminalPerpMarket,
} from "../src/components/MarketsTradingTerminal.tsx";
import { clickButton } from "./dom-helpers.ts";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const longHeavyMarket: TerminalPerpMarket = {
  ticker: "SAMALT",
  name: "Sam Altman",
  currentPrice: 104,
  indexPrice: 100,
  changePercent24h: 4,
  volume24h: 10000,
  openInterest: 10000,
  longOpenInterest: 9000,
  shortOpenInterest: 1000,
  fundingRatePct: 0,
  maxLeverage: 20,
  feeBps: 10,
  priceHistory: [],
};

const shortHeavyMarket: TerminalPerpMarket = {
  ...longHeavyMarket,
  currentPrice: 96,
  changePercent24h: -4,
  longOpenInterest: 1000,
  shortOpenInterest: 9000,
};

const longPosition: ExistingPerpPosition = {
  id: "pos-1",
  ticker: "SAMALT",
  side: "long",
  notionalPts: 2000,
  marginPts: 400,
  leverage: 5,
  entryPrice: 100,
  markPrice: 104,
  liquidationPrice: 82.5,
  unrealizedPnlPts: 80,
  unrealizedPnlPct: 20,
};

const shortPosition: ExistingPerpPosition = {
  ...longPosition,
  side: "short",
  markPrice: 96,
  liquidationPrice: 117.5,
};

function dialogText(): string {
  return document.querySelector('[role="alertdialog"]')?.textContent ?? "";
}

function renderPanel(market: TerminalPerpMarket, existingPosition: ExistingPerpPosition): void {
  harness.render(
    <PerpOrderPanel
      market={market}
      balancePts={1000}
      existingPosition={existingPosition}
      onOpenPerp={() => {}}
      onRebalancePerp={() => {}}
      onClosePerp={() => {}}
    />,
  );
}

it('prices a long close confirmation at the post-close mark the server settles at (spec/markets/spotPerp.md, "Closing a perp settles equity and canonical fees at mark price without touching spot")', () => {
  renderPanel(longHeavyMarket, longPosition);
  clickButton("Close");
  clickButton("Close LONG $SAMALT");

  expect(dialogText()).toContain("103.75");
  expect(dialogText()).toContain("+75 pts");
});

it('prices a short close confirmation at the post-close mark the server settles at (spec/markets/spotPerp.md, "Closing a perp settles equity and canonical fees at mark price without touching spot")', () => {
  renderPanel(shortHeavyMarket, shortPosition);
  clickButton("Close");
  clickButton("Close SHORT $SAMALT");

  expect(dialogText()).toContain("96.25");
  expect(dialogText()).toContain("+75 pts");
});

it('prices a positions-list close confirmation at the post-close mark the server settles at (spec/markets/spotPerp.md, "Closing a perp settles equity and canonical fees at mark price without touching spot")', () => {
  harness.render(
    <MarketsTradingTerminal
      market={{ kind: "perp", data: longHeavyMarket }}
      balancePts={1000}
      timeRange="1D"
      onTimeRangeChange={() => {}}
      perpPositions={[longPosition]}
      onClosePerp={() => {}}
    />,
  );
  clickButton("Close Position");

  expect(dialogText()).toContain("103.75");
  expect(dialogText()).toContain("+75 pts");
});

it('prices closing the market\'s only position at the index the server settles at (spec/markets/spotPerp.md, "Closing a perp settles equity and canonical fees at mark price without touching spot")', () => {
  renderPanel(
    { ...longHeavyMarket, currentPrice: 105, longOpenInterest: 2000, shortOpenInterest: 0 },
    { ...longPosition, markPrice: 105, unrealizedPnlPts: 100, unrealizedPnlPct: 25 },
  );
  clickButton("Close");
  clickButton("Close LONG $SAMALT");

  expect(dialogText()).toContain("100 pts");
  expect(dialogText()).toContain("0 pts (+0.0%)");
});

it('keeps the mark-based close estimate when the open-interest split is unknown (spec/markets/spotPerp.md, "Closing a perp settles equity and canonical fees at mark price without touching spot")', () => {
  renderPanel({ ...longHeavyMarket, indexPrice: undefined, longOpenInterest: undefined, shortOpenInterest: undefined }, longPosition);
  clickButton("Close");
  clickButton("Close LONG $SAMALT");

  expect(dialogText()).toContain("104 pts");
  expect(dialogText()).toContain("+80 pts");
});
