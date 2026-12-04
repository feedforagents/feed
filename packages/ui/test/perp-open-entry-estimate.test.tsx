// @vitest-environment happy-dom
import { expect, it } from "vitest";
import {
  PerpOrderPanel,
  type PerpOpenOrderInput,
  type TerminalPerpMarket,
} from "../src/components/MarketsTradingTerminal.tsx";
import { clickButton, samaltPerpMarket, setAmount } from "./dom-helpers.ts";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const container = () => harness.container;

const skewedMarket: TerminalPerpMarket = {
  ...samaltPerpMarket,
  currentPrice: 104,
  indexPrice: 100,
  openInterest: 10000,
  longOpenInterest: 9000,
  shortOpenInterest: 1000,
};

function renderPanel(market: TerminalPerpMarket, submitted: PerpOpenOrderInput[]): void {
  harness.render(
    <PerpOrderPanel
      market={market}
      balancePts={10000}
      onOpenPerp={(order) => {
        submitted.push(order);
      }}
    />,
  );
}

it("estimates a short open at the post-open mark the server fills at (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPanel(skewedMarket, submitted);
  clickButton("Short");
  setAmount(harness, "200");

  expect(container()?.textContent).toContain("103.18");
  expect(container()?.textContent).toContain("121.24");
  expect(container()?.textContent).not.toContain("103.48");
});

it("estimates a long open at the post-open mark the server fills at (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPanel(skewedMarket, submitted);
  setAmount(harness, "200");

  expect(container()?.textContent).toContain("104.09");
  expect(container()?.textContent).not.toContain("104.52");
});

it("shows the current mark as the entry estimate before a margin is entered (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPanel({ ...skewedMarket, longOpenInterest: 1000, shortOpenInterest: 9000 }, submitted);
  setAmount(harness, "");

  expect(container()?.textContent).toContain("Est. Entry104 pts");
  expect(container()?.textContent).not.toContain("Est. Entry96 pts");
});

it("keeps the current mark as the entry estimate when the OI split is unknown (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPanel(samaltPerpMarket, submitted);
  setAmount(harness, "200");

  expect(container()?.textContent).toContain("Est. Entry100 pts");
});
