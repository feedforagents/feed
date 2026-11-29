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

type ReduceAttempt = {
  submitDisabled: boolean | undefined;
  submitted: PerpRebalanceOrderInput[];
  closed: string[];
};

function attemptReduce(overrides: Partial<ExistingPerpPosition>, amount: string): ReduceAttempt {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  harness.render(
    <PerpOrderPanel
      market={samaltPerpMarket}
      balancePts={1000}
      existingPosition={makePerpPosition(overrides)}
      onOpenPerp={() => {}}
      onRebalancePerp={(order) => submitted.push(order)}
      onClosePerp={(positionId) => closed.push(positionId)}
    />,
  );
  clickButton("Reduce");
  setAmount(harness, amount);
  const submitLabel = buttonByText("Reduce LONG") ? "Reduce LONG" : "Close LONG $SAMALT";
  const submitDisabled = buttonByText(submitLabel)?.disabled;
  clickButton(submitLabel);
  if (buttonByText("Confirm Trade")) clickButton("Confirm Trade");
  return { submitDisabled, submitted, closed };
}

it("does not submit a partial reduce below the minimum order size (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const attempt = attemptReduce({}, "5");

  expect(attempt.submitDisabled).toBe(true);
  expect(attempt.submitted).toEqual([]);
  expect(attempt.closed).toEqual([]);
});

it("does not submit a partial reduce that would leave a position below the minimum order size (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const attempt = attemptReduce({ notionalPts: 15, marginPts: 3 }, "10");

  expect(attempt.submitDisabled).toBe(true);
  expect(attempt.submitted).toEqual([]);
  expect(attempt.closed).toEqual([]);
});

it("submits a partial reduce at the minimum order size boundary (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const attempt = attemptReduce({ notionalPts: 20, marginPts: 4 }, "10");

  expect(attempt.submitDisabled).toBe(false);
  expect(attempt.submitted).toEqual([
    expect.objectContaining({ action: "reduce", positionId: "pos-1", deltaNotionalPts: 10, resultingNotionalPts: 10 }),
  ]);
  expect(attempt.closed).toEqual([]);
});

it("still closes the full position from the reduce form (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const attempt = attemptReduce({ notionalPts: 15, marginPts: 3 }, "15");

  expect(attempt.submitted).toEqual([]);
  expect(attempt.closed).toEqual(["pos-1"]);
});
