// @vitest-environment happy-dom
import { expect, it } from "vitest";
import {
  PerpOrderPanel,
  type PerpOpenOrderInput,
  type PerpRebalanceOrderInput,
} from "../src/components/MarketsTradingTerminal.tsx";
import { buttonByText, clickButton, makePerpPosition, samaltPerpMarket, setAmount } from "./dom-helpers.ts";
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

it("blocks a perp open whose notional exceeds the market order limit the server enforces (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPanel(3000, submitted);
  setAmount(harness, "2100");

  expect(buttonByText("Open Long 5x")?.disabled).toBe(true);
  expect(container()?.textContent).toContain("market limit");
  clickButton("Open Long 5x");
  expect(submitted).toEqual([]);
});

it("submits a perp open at the market order limit (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPanel(3000, submitted);
  setAmount(harness, "2000");
  clickButton("Open Long 5x");
  clickButton("Confirm Trade");

  expect(submitted).toEqual([{ ticker: "SAMALT", side: "long", marginPts: 2000, notionalPts: 10000, leverage: 5 }]);
});

it("blocks a perp add whose delta notional exceeds the market order limit (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  harness.render(
    <PerpOrderPanel
      market={samaltPerpMarket}
      balancePts={3000}
      existingPosition={makePerpPosition()}
      onOpenPerp={() => {}}
      onRebalancePerp={(order) => submitted.push(order)}
      onClosePerp={() => {}}
    />,
  );
  setAmount(harness, "2100");

  expect(buttonByText("Add to LONG")?.disabled).toBe(true);
  expect(container()?.textContent).toContain("market limit");
  clickButton("Add to LONG");
  expect(submitted).toEqual([]);
});
