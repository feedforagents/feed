// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { clickButton, setAmount } from "./dom-helpers.ts";
import { createPerpPanelHarness, longPerpPosition as longPosition, perpPanelMarket as market } from "./perp-panel-harness.tsx";

const { harness, renderPanel } = createPerpPanelHarness();

const longHeavyMarket = {
  ...market,
  currentPrice: 104,
  indexPrice: 100,
  openInterest: 10_000,
  longOpenInterest: 9000,
  shortOpenInterest: 1000,
};

const shortHeavyMarket = {
  ...market,
  currentPrice: 96,
  indexPrice: 100,
  openInterest: 10_000,
  longOpenInterest: 1000,
  shortOpenInterest: 9000,
};

const longFlipPosition = {
  ...longPosition,
  notionalPts: 2000,
  marginPts: 400,
  leverage: 5,
  markPrice: 104,
  liquidationPrice: 82.5,
  unrealizedPnlPts: 80,
  unrealizedPnlPct: 20,
};

it('prices a long flip available balance at the post-close mark the server settles the close leg at (spec/markets/spotPerp.md, "Closing a perp settles equity and canonical fees at mark price without touching spot")', () => {
  renderPanel(longHeavyMarket, longFlipPosition, 0);
  clickButton("Flip");

  expect(document.body.textContent).toContain("Flip Avail 473 pts");

  setAmount(harness, "475");
  expect(document.body.textContent).toContain("Insufficient available balance (473 pts).");
});

it('prices a short flip available balance at the post-close mark the server settles the close leg at (spec/markets/spotPerp.md, "Closing a perp settles equity and canonical fees at mark price without touching spot")', () => {
  renderPanel(
    shortHeavyMarket,
    { ...longFlipPosition, side: "short" as const, markPrice: 96, liquidationPrice: 117.5 },
    0,
  );
  clickButton("Flip");

  expect(document.body.textContent).toContain("Flip Avail 473 pts");
});

it('prices a flip of the market\'s only position at the index the server settles the close leg at (spec/markets/spotPerp.md, "Closing a perp settles equity and canonical fees at mark price without touching spot")', () => {
  renderPanel(
    { ...longHeavyMarket, currentPrice: 105, longOpenInterest: 2000, shortOpenInterest: 0 },
    { ...longFlipPosition, markPrice: 105, unrealizedPnlPts: 100, unrealizedPnlPct: 25 },
    0,
  );
  clickButton("Flip");

  expect(document.body.textContent).toContain("Flip Avail 398 pts");
});

it('keeps the current-mark flip available balance when the open-interest split is unknown (spec/markets/spotPerp.md, "Closing a perp settles equity and canonical fees at mark price without touching spot")', () => {
  renderPanel(
    { ...longHeavyMarket, indexPrice: undefined, longOpenInterest: undefined, shortOpenInterest: undefined },
    longFlipPosition,
    0,
  );
  clickButton("Flip");

  expect(document.body.textContent).toContain("Flip Avail 478 pts");
});

it('shows the equity-funded flip amount while the balance is unknown (spec/markets/spotPerp.md, "Closing a perp settles equity and canonical fees at mark price without touching spot")', () => {
  renderPanel(longHeavyMarket, longFlipPosition, null);
  clickButton("Flip");

  expect(document.body.textContent).toContain("Flip Avail 473 pts");
  expect(document.body.textContent).not.toContain("Flip Avail —");

  setAmount(harness, "475");
  expect(document.body.textContent).toContain("Insufficient available balance (473 pts).");
});
