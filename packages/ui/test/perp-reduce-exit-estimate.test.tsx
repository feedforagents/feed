// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { clickButton, setAmount } from "./dom-helpers.ts";
import { createPerpPanelHarness, longPerpPosition as longPosition, perpPanelMarket as market } from "./perp-panel-harness.tsx";

const { harness, renderPanel } = createPerpPanelHarness();

it("prices a long reduce at the post-reduce mark the server settles at (spec/markets/spotPerp.md, \"Closing a perp settles equity and canonical fees at mark price without touching spot\")", () => {
  renderPanel(
    {
      ...market,
      currentPrice: 104,
      indexPrice: 100,
      openInterest: 10_000,
      longOpenInterest: 9000,
      shortOpenInterest: 1000,
    },
    {
      ...longPosition,
      notionalPts: 2000,
      marginPts: 180,
      leverage: 11,
      markPrice: 104,
      liquidationPrice: 91,
      unrealizedPnlPts: 80,
      unrealizedPnlPct: 44.44,
    },
    500,
  );
  clickButton("Reduce");
  setAmount(harness, "1000");
  clickButton("Reduce LONG");

  expect(document.body.textContent).toContain("Est. Price103.88 pts");
  expect(document.body.textContent).toContain("Est. Liquidation93.50 pts");
  expect(document.body.textContent).toContain("Resulting liquidation distance is tight (10.0%)");
});

it("prices a short reduce at the post-reduce mark the server settles at (spec/markets/spotPerp.md, \"Closing a perp settles equity and canonical fees at mark price without touching spot\")", () => {
  renderPanel(
    {
      ...market,
      currentPrice: 96,
      indexPrice: 100,
      openInterest: 10_000,
      longOpenInterest: 1000,
      shortOpenInterest: 9000,
    },
    {
      ...longPosition,
      side: "short",
      notionalPts: 2000,
      marginPts: 180,
      leverage: 11,
      markPrice: 96,
      liquidationPrice: 109,
      unrealizedPnlPts: 80,
      unrealizedPnlPct: 44.44,
    },
    500,
  );
  clickButton("Reduce");
  setAmount(harness, "1000");
  clickButton("Reduce SHORT");

  expect(document.body.textContent).toContain("Est. Price96.12 pts");
  expect(document.body.textContent).toContain("Est. Liquidation106.50 pts");
});

it("keeps the current mark for a reduce when open interest is unknown (spec/markets/spotPerp.md, \"Closing a perp settles equity and canonical fees at mark price without touching spot\")", () => {
  renderPanel();
  clickButton("Reduce");
  setAmount(harness, "50");
  clickButton("Reduce LONG");

  expect(document.body.textContent).toContain("Est. Price90 pts");
});
