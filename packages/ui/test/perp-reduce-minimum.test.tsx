// @vitest-environment happy-dom
import { expect, it } from "vitest";
import {
  PerpOrderPanel,
  type ExistingPerpPosition,
  type PerpRebalanceOrderInput,
} from "../src/components/MarketsTradingTerminal.tsx";
import { buttonByText, clickButton, makePerpPosition, samaltPerpMarket, setAmount } from "./dom-helpers.ts";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderPanel(
  existingPosition: ExistingPerpPosition,
  submitted: PerpRebalanceOrderInput[],
  closed: string[],
): void {
  harness.render(
    <PerpOrderPanel
      market={samaltPerpMarket}
      balancePts={100}
      existingPosition={existingPosition}
      onOpenPerp={() => {}}
      onRebalancePerp={(order) => submitted.push(order)}
      onClosePerp={(positionId) => closed.push(positionId)}
    />,
  );
}

function reduceButton(): HTMLButtonElement | undefined {
  return buttonByText("Reduce LONG");
}

it("does not submit a partial reduce below the minimum order size (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  renderPanel(makePerpPosition({}), submitted, closed);
  clickButton("Reduce");
  setAmount(harness, "5");

  expect(reduceButton()?.disabled).toBe(true);
  clickButton("Reduce LONG");

  expect(submitted).toEqual([]);
  expect(closed).toEqual([]);
});

it("does not submit a partial reduce that would leave a position below the minimum order size (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  renderPanel(makePerpPosition({ notionalPts: 15, marginPts: 3 }), submitted, closed);
  clickButton("Reduce");
  setAmount(harness, "10");

  expect(reduceButton()?.disabled).toBe(true);
  clickButton("Reduce LONG");

  expect(submitted).toEqual([]);
  expect(closed).toEqual([]);
});

it("submits a partial reduce at the minimum order size boundary (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  renderPanel(makePerpPosition({ notionalPts: 20, marginPts: 4 }), submitted, closed);
  clickButton("Reduce");
  setAmount(harness, "10");

  expect(reduceButton()?.disabled).toBe(false);
  clickButton("Reduce LONG");
  clickButton("Confirm Trade");

  expect(submitted).toEqual([
    expect.objectContaining({
      action: "reduce",
      positionId: "pos-1",
      deltaNotionalPts: 10,
      resultingNotionalPts: 10,
    }),
  ]);
  expect(closed).toEqual([]);
});

it("still closes the full position from the reduce form (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  renderPanel(makePerpPosition({ notionalPts: 15, marginPts: 3 }), submitted, closed);
  clickButton("Reduce");
  setAmount(harness, "15");
  clickButton("Close LONG $SAMALT");
  clickButton("Confirm Trade");

  expect(submitted).toEqual([]);
  expect(closed).toEqual(["pos-1"]);
});
