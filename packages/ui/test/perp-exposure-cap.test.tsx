// @vitest-environment happy-dom
import { expect, it } from "vitest";
import {
  MarketsTradingTerminal,
  type ExistingPerpPosition,
  type PerpOpenOrderInput,
  type PerpRebalanceOrderInput,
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
): void {
  harness.render(
    <MarketsTradingTerminal
      market={{ kind: "perp", data: samaltPerpMarket }}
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

it("blocks a perp add that would push total exposure past the per-user cap (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  const rebalanced: PerpRebalanceOrderInput[] = [];
  renderTerminal([makePerpPosition(), otherPosition("a", 999_745)], submitted, rebalanced);
  setAmount(harness, "2");

  expect(buttonByText("Add to LONG")?.disabled).toBe(true);
  expect(container()?.textContent).toContain("exposure");
  expect(rebalanced).toEqual([]);
});

it("blocks a fresh perp open when the account already holds the maximum open positions (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  const positions = Array.from({ length: 50 }, (_, i) => otherPosition(String(i), 100));
  renderTerminal(positions, submitted);
  setAmount(harness, "2");

  expect(buttonByText("Open Long 5x")?.disabled).toBe(true);
  expect(submitted).toEqual([]);
});
