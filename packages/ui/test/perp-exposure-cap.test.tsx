// @vitest-environment happy-dom
import { expect, it } from "vitest";
import {
  MarketsTradingTerminal,
  PerpOrderPanel,
  type ExistingPerpPosition,
  type PerpOpenOrderInput,
  type PerpRebalanceOrderInput,
  type TerminalPerpMarket,
} from "../src/components/MarketsTradingTerminal.tsx";
import { buttonByText, makePerpPosition, samaltPerpMarket, setAmount } from "./dom-helpers.ts";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const container = () => harness.container;

function otherPosition(id: string, notionalPts: number): ExistingPerpPosition {
  return makePerpPosition({ id, ticker: `OTHER${id}`, notionalPts, marginPts: notionalPts / 5 });
}

function renderTerminal(
  positions: readonly ExistingPerpPosition[],
  submitted: PerpOpenOrderInput[],
  rebalanced: PerpRebalanceOrderInput[] = [],
  market: TerminalPerpMarket = samaltPerpMarket,
): void {
  harness.render(
    <MarketsTradingTerminal
      market={{ kind: "perp", data: market }}
      balancePts={100}
      timeRange="1D"
      onTimeRangeChange={() => {}}
      perpPositions={positions}
      onOpenPerp={(order) => {
        submitted.push(order);
      }}
      onRebalancePerp={(order) => {
        rebalanced.push(order);
      }}
    />,
  );
}

it("blocks a perp open that would push total exposure past the per-user cap (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderTerminal([otherPosition("a", 999_995)], submitted);
  setAmount(harness, "2");

  expect(buttonByText("Open Long 5x")?.disabled).toBe(true);
  expect(container()?.textContent).toContain("exposure");
  expect(submitted).toEqual([]);
});

it("allows a perp open that lands exactly on the per-user exposure cap (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderTerminal([otherPosition("a", 999_990)], submitted);
  setAmount(harness, "2");

  expect(buttonByText("Open Long 5x")?.disabled).toBe(false);
});

function expectAddBlocked(rebalanced: PerpRebalanceOrderInput[]): void {
  setAmount(harness, "2");

  expect(buttonByText("Add to LONG")?.disabled).toBe(true);
  expect(container()?.textContent).toContain("exposure");
  expect(rebalanced).toEqual([]);
}

it("blocks a perp add that would push total exposure past the per-user cap (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  const rebalanced: PerpRebalanceOrderInput[] = [];
  renderTerminal([makePerpPosition(), otherPosition("a", 999_745)], submitted, rebalanced);
  expectAddBlocked(rebalanced);
});

function expectFreshOpenBlocked(positions: readonly ExistingPerpPosition[], market: TerminalPerpMarket = samaltPerpMarket): void {
  const submitted: PerpOpenOrderInput[] = [];
  renderTerminal(positions, submitted, [], market);
  setAmount(harness, "2");

  expect(buttonByText("Open Long 5x")?.disabled).toBe(true);
  expect(submitted).toEqual([]);
}

it("applies the exposure cap delivered with the market data (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  expectFreshOpenBlocked([otherPosition("a", 499_995)], { ...samaltPerpMarket, maxUserExposureCents: 50_000_000 });
});

it("counts the existing position toward exposure when the positions list omits it (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const rebalanced: PerpRebalanceOrderInput[] = [];
  harness.render(
    <PerpOrderPanel
      market={samaltPerpMarket}
      balancePts={100}
      existingPosition={makePerpPosition({ notionalPts: 999_995, marginPts: 199_999 })}
      onOpenPerp={() => {}}
      onRebalancePerp={(order) => {
        rebalanced.push(order);
      }}
    />,
  );
  expectAddBlocked(rebalanced);
});

it("blocks a fresh perp open when the account already holds the maximum open positions (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  expectFreshOpenBlocked(Array.from({ length: 50 }, (_, i) => otherPosition(String(i), 100)));
});
