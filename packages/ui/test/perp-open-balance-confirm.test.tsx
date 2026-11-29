// @vitest-environment happy-dom
import { expect, it } from "vitest";
import {
  PerpOrderPanel,
  type PerpOpenOrderInput,
  type PerpRebalanceOrderInput,
} from "../src/components/MarketsTradingTerminal.tsx";
import { clickButton, makePerpPosition, samaltPerpMarket, setAmount } from "./dom-helpers.ts";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const container = () => harness.container;

function renderPanel(balancePts: number, submitted: PerpOpenOrderInput[]): void {
  harness.render(
    <PerpOrderPanel
      market={samaltPerpMarket}
      balancePts={balancePts}
      onOpenPerp={(order) => {
        submitted.push(order);
      }}
    />,
  );
}

it("does not submit a confirmed perp open after the balance drops below the required margin and fee while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPanel(100, submitted);
  setAmount(harness, "80");
  clickButton("Open Long 5x");

  renderPanel(80.39, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([]);
  expect(container()?.textContent).toContain("Insufficient balance");
});

it("submits the confirmed perp open while the balance still covers the required margin and fee (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPanel(100, submitted);
  setAmount(harness, "80");
  clickButton("Open Long 5x");

  renderPanel(80.4, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([{ ticker: "SAMALT", side: "long", marginPts: 80, notionalPts: 400, leverage: 5 }]);
});

const existingPosition = makePerpPosition();

function renderRebalancePanel(balancePts: number, submitted: PerpRebalanceOrderInput[], closed: string[] = []): void {
  harness.render(
    <PerpOrderPanel
      market={samaltPerpMarket}
      balancePts={balancePts}
      existingPosition={existingPosition}
      onOpenPerp={() => {}}
      onRebalancePerp={(order) => submitted.push(order)}
      onClosePerp={(positionId) => closed.push(positionId)}
    />,
  );
}

it("does not submit a confirmed perp add after the balance drops below the required margin and fee while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  renderRebalancePanel(100, submitted);
  setAmount(harness, "80");
  clickButton("Add to LONG");

  renderRebalancePanel(80.39, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([]);
  expect(container()?.textContent).toContain("Insufficient available balance");
});

it("submits the confirmed perp add while the balance still covers the required margin and fee (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  renderRebalancePanel(100, submitted);
  setAmount(harness, "80");
  clickButton("Add to LONG");

  renderRebalancePanel(80.4, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toHaveLength(1);
  expect(submitted[0]?.marginPts).toBe(80);
});

it("submits a confirmed perp reduce with no available balance (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  renderRebalancePanel(0, submitted);
  clickButton("Reduce");
  setAmount(harness, "50");
  clickButton("Reduce LONG");
  clickButton("Confirm Trade");

  expect(submitted).toHaveLength(1);
  expect(submitted[0]?.mode).toBe("reduce");
  expect(submitted[0]?.deltaNotionalPts).toBe(50);
});

it("submits a confirmed perp close with no available balance (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  const closed: string[] = [];
  renderRebalancePanel(0, submitted, closed);
  clickButton("Close");
  clickButton("Close LONG $SAMALT");
  clickButton("Confirm Trade");

  expect(closed).toEqual(["pos-1"]);
  expect(submitted).toEqual([]);
});
