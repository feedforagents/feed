// @vitest-environment happy-dom
import { expect, it } from "vitest";
import {
  PerpOrderPanel,
  type ExistingPerpPosition,
  type PerpRebalanceOrderInput,
  type TerminalPerpMarket,
} from "../src/components/MarketsTradingTerminal.tsx";
import { domHelpers } from "./prediction-order-panel.tsx";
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
const { setAmount, clickButton } = domHelpers(() => harness.container);

function positionWithNotional(notionalPts: number): ExistingPerpPosition {
  return {
    id: "pos-1",
    ticker: "SAMALT",
    side: "long",
    notionalPts,
    marginPts: notionalPts / 5,
    leverage: 5,
    entryPrice: 100,
    markPrice: 100,
    liquidationPrice: 82.5,
    unrealizedPnlPts: 0,
    unrealizedPnlPct: 0,
  };
}

function renderPanel(
  notionalPts: number,
  submitted: PerpRebalanceOrderInput[],
  closed: string[],
): void {
  harness.render(
    <PerpOrderPanel
      market={market}
      balancePts={100}
      existingPosition={positionWithNotional(notionalPts)}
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

function confirmReduce(amount: string, actionButton: string, rerenderNotionalPts?: number) {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  renderPanel(250, submitted, closed);
  clickButton("Reduce");
  setAmount(amount);
  clickButton(actionButton);
  if (rerenderNotionalPts !== undefined) renderPanel(rerenderNotionalPts, submitted, closed);
  clickButton("Confirm Trade");
  return { submitted, closed };
}

function expectSubmittedReduce(
  submitted: PerpRebalanceOrderInput[],
  resultingNotionalPts?: number,
): void {
  expect(submitted).toHaveLength(1);
  expect(submitted[0]?.mode).toBe("reduce");
  expect(submitted[0]?.deltaNotionalPts).toBe(200);
  if (resultingNotionalPts !== undefined) {
    expect(submitted[0]?.resultingNotionalPts).toBe(resultingNotionalPts);
  }
}

it("does not turn a confirmed partial reduce into a full close when the position shrinks below the reduce amount while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const { submitted, closed } = confirmReduce("200", "Reduce LONG", 100);

  expect(closed).toEqual([]);
  expect(submitted).toEqual([]);
});

it("submits the confirmed partial reduce while the position still covers the reduce amount (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const { submitted, closed } = confirmReduce("200", "Reduce LONG");

  expect(closed).toEqual([]);
  expectSubmittedReduce(submitted, 50);
});

it("submits the confirmed partial reduce when the position grows while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const { submitted, closed } = confirmReduce("200", "Reduce LONG", 400);

  expect(closed).toEqual([]);
  expectSubmittedReduce(submitted);
});

it("still closes when the reduce amount already covers the whole position before confirmation (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const { submitted, closed } = confirmReduce("250", "Close LONG $SAMALT");

  expect(closed).toEqual(["pos-1"]);
  expect(submitted).toEqual([]);
});
