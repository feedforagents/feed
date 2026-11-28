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
const container = () => harness.container;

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

function setAmount(value: string): void {
  const input = container()?.querySelector<HTMLInputElement>("input[type='number']");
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
  act(() => {
    button?.click();
  });
}

it("does not turn a confirmed partial reduce into a full close when the position shrinks below the reduce amount while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  renderPanel(250, submitted, closed);
  clickButton("Reduce");
  setAmount("200");
  clickButton("Reduce LONG");

  renderPanel(100, submitted, closed);
  clickButton("Confirm Trade");

  expect(closed).toEqual([]);
  expect(submitted).toEqual([]);
});

it("submits the confirmed partial reduce while the position still covers the reduce amount (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  renderPanel(250, submitted, closed);
  clickButton("Reduce");
  setAmount("200");
  clickButton("Reduce LONG");
  clickButton("Confirm Trade");

  expect(closed).toEqual([]);
  expect(submitted).toHaveLength(1);
  expect(submitted[0]?.mode).toBe("reduce");
  expect(submitted[0]?.deltaNotionalPts).toBe(200);
  expect(submitted[0]?.resultingNotionalPts).toBe(50);
});

it("submits the confirmed partial reduce when the position grows while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  renderPanel(250, submitted, closed);
  clickButton("Reduce");
  setAmount("200");
  clickButton("Reduce LONG");

  renderPanel(400, submitted, closed);
  clickButton("Confirm Trade");

  expect(closed).toEqual([]);
  expect(submitted).toHaveLength(1);
  expect(submitted[0]?.mode).toBe("reduce");
  expect(submitted[0]?.deltaNotionalPts).toBe(200);
});

it("still closes when the reduce amount already covers the whole position before confirmation (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  renderPanel(250, submitted, closed);
  clickButton("Reduce");
  setAmount("250");
  clickButton("Close LONG $SAMALT");
  clickButton("Confirm Trade");

  expect(closed).toEqual(["pos-1"]);
  expect(submitted).toEqual([]);
});
