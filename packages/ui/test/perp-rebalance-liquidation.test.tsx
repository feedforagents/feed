// @vitest-environment happy-dom
import { expect, it } from "vitest";
import {
  PerpOrderPanel,
  type ExistingPerpPosition,
  type TerminalPerpMarket,
} from "../src/components/MarketsTradingTerminal.tsx";
import { clickButton, setAmount } from "./dom-helpers.ts";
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

function renderPanel(
  panelMarket: TerminalPerpMarket = market,
  position: ExistingPerpPosition = longPosition,
  balancePts = 100,
): void {
  harness.render(
    <PerpOrderPanel
      market={panelMarket}
      balancePts={balancePts}
      existingPosition={position}
      onOpenPerp={() => undefined}
      onRebalancePerp={() => undefined}
      onClosePerp={() => undefined}
    />,
  );
}

it("keeps the entry-based liquidation price when confirming a partial reduce (spec/markets/spotPerp.md, \"A position whose mark-price equity breaches maintenance margin is liquidated\")", () => {
  renderPanel();
  clickButton("Reduce");
  setAmount(harness, "50");
  clickButton("Reduce LONG");

  expect(document.body.textContent).toContain("Est. Liquidation");
  expect(document.body.textContent).toContain("82.51 pts");
  expect(document.body.textContent).not.toContain("74.25 pts");
});

it("blends the entry price when confirming an add to a position in drawdown (spec/markets/spotPerp.md, \"A position whose mark-price equity breaches maintenance margin is liquidated\")", () => {
  renderPanel();
  setAmount(harness, "20");
  clickButton("Add to LONG");

  expect(document.body.textContent).toContain("Est. Liquidation");
  expect(document.body.textContent).toContain("78.16 pts");
  expect(document.body.textContent).not.toContain("74.25 pts");
});

it("releases margin and funding in proportion when confirming a long reduce (spec/markets/spotPerp.md, \"A position whose mark-price equity breaches maintenance margin is liquidated\")", () => {
  renderPanel(market, {
    ...longPosition,
    markPrice: 95,
    unrealizedPnlPts: -7,
    unrealizedPnlPct: -35,
  });
  clickButton("Reduce");
  setAmount(harness, "50");
  clickButton("Reduce LONG");

  expect(document.body.textContent).toContain("Est. Liquidation");
  expect(document.body.textContent).toContain("84.51 pts");
});

it("releases margin and funding in proportion when confirming a short reduce (spec/markets/spotPerp.md, \"A position whose mark-price equity breaches maintenance margin is liquidated\")", () => {
  renderPanel(
    { ...market, currentPrice: 105, indexPrice: 105 },
    {
      ...longPosition,
      side: "short",
      markPrice: 105,
      liquidationPrice: 117.5,
      unrealizedPnlPts: -7,
      unrealizedPnlPct: -35,
    },
  );
  clickButton("Reduce");
  setAmount(harness, "50");
  clickButton("Reduce SHORT");

  expect(document.body.textContent).toContain("Est. Liquidation");
  expect(document.body.textContent).toContain("115.49 pts");
});

it("blends an add at the post-order mark when confirming (spec/markets/spotPerp.md, \"Opening a perp enforces the 20x leverage cap and updates only the mark premium\")", () => {
  renderPanel(
    {
      ...market,
      currentPrice: 100,
      indexPrice: 100,
      openInterest: 600,
      longOpenInterest: 300,
      shortOpenInterest: 300,
    },
    {
      ...longPosition,
      marginPts: 5,
      leverage: 20,
      markPrice: 100,
      liquidationPrice: 97.5,
      unrealizedPnlPts: 0,
      unrealizedPnlPct: 0,
    },
    200,
  );
  setAmount(harness, "100");
  clickButton("Add to LONG");

  expect(document.body.textContent).toContain("Est. Price103.84 pts");
  expect(document.body.textContent).toContain("Est. Liquidation101.06 pts");
});

function confirmFlip(panelMarket: TerminalPerpMarket, position: ExistingPerpPosition, marginPts: string): void {
  renderPanel(panelMarket, position);
  clickButton("Flip");
  setAmount(harness, marginPts);
  clickButton(`Flip to ${position.side === "long" ? "SHORT" : "LONG"} 5x`);
}

it("fills a flip at the post-flip mark when the flipper holds all open interest (spec/markets/spotPerp.md, \"Opening a perp enforces the 20x leverage cap and updates only the mark premium\")", () => {
  confirmFlip(
    { ...market, currentPrice: 105, indexPrice: 100, openInterest: 100, longOpenInterest: 100, shortOpenInterest: 0 },
    { ...longPosition, entryPrice: 105, markPrice: 105, liquidationPrice: 86.63, unrealizedPnlPts: 0, unrealizedPnlPct: 0 },
    "20",
  );

  expect(document.body.textContent).toContain("Est. Price95 pts");
  expect(document.body.textContent).toContain("Est. Liquidation111.62 pts");
  expect(document.body.textContent).not.toContain("Resulting liquidation distance is tight");
});

it("fills a short-to-long flip at the post-flip mark (spec/markets/spotPerp.md, \"Opening a perp enforces the 20x leverage cap and updates only the mark premium\")", () => {
  confirmFlip(
    { ...market, currentPrice: 100.45, indexPrice: 100, openInterest: 550, longOpenInterest: 300, shortOpenInterest: 250 },
    {
      ...longPosition,
      side: "short",
      notionalPts: 200,
      marginPts: 40,
      entryPrice: 100.45,
      markPrice: 100.45,
      liquidationPrice: 112.98,
      unrealizedPnlPts: 0,
      unrealizedPnlPct: 0,
    },
    "30",
  );

  expect(document.body.textContent).toContain("Est. Price104 pts");
  expect(document.body.textContent).toContain("Est. Liquidation85.80 pts");
});

it("fills a flip at the current mark when open interest is unknown (spec/markets/spotPerp.md, \"Opening a perp enforces the 20x leverage cap and updates only the mark premium\")", () => {
  confirmFlip(market, longPosition, "20");

  expect(document.body.textContent).toContain("Est. Price90 pts");
  expect(document.body.textContent).toContain("Est. Liquidation105.75 pts");
});
