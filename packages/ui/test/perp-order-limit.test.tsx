// @vitest-environment happy-dom
import { expect, it } from "vitest";
import type { PerpOpenOrderInput, PerpRebalanceOrderInput } from "../src/components/MarketsTradingTerminal.tsx";
import { buttonByText, clickButton, samaltPerpMarket, setAmount } from "./dom-helpers.ts";
import { renderPerpOpenPanel, renderPerpRebalancePanel } from "./perp-panel-helpers.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const container = () => harness.container;

const higherLimitMarket = { ...samaltPerpMarket, orderLimitCents: 2_000_000 };

it("blocks a perp open whose notional exceeds the market order limit the server enforces (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPerpOpenPanel(harness, 3000, submitted);
  setAmount(harness, "2100");

  expect(buttonByText("Open Long 5x")?.disabled).toBe(true);
  expect(container()?.textContent).toContain("market limit");
  clickButton("Open Long 5x");
  expect(submitted).toEqual([]);
});

it("submits a perp open at the market order limit (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPerpOpenPanel(harness, 3000, submitted);
  setAmount(harness, "2000");
  clickButton("Open Long 5x");
  clickButton("Confirm Trade");

  expect(submitted).toEqual([{ ticker: "SAMALT", side: "long", marginPts: 2000, notionalPts: 10000, leverage: 5 }]);
});

it("submits a perp open above the old limit when the server delivers a higher market order limit (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPerpOpenPanel(harness, 3000, submitted, higherLimitMarket);
  setAmount(harness, "2100");
  clickButton("Open Long 5x");
  clickButton("Confirm Trade");

  expect(submitted).toEqual([{ ticker: "SAMALT", side: "long", marginPts: 2100, notionalPts: 10500, leverage: 5 }]);
});

it("does not submit a confirmed perp open after the market order limit drops below its notional while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPerpOpenPanel(harness, 3000, submitted, higherLimitMarket);
  setAmount(harness, "2100");
  clickButton("Open Long 5x");

  renderPerpOpenPanel(harness, 3000, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([]);
  expect(container()?.textContent).toContain("market limit");
});

it("blocks a perp add whose delta notional exceeds the market order limit (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  renderPerpRebalancePanel(harness, 3000, submitted);
  setAmount(harness, "2100");

  expect(buttonByText("Add to LONG")?.disabled).toBe(true);
  expect(container()?.textContent).toContain("market limit");
  clickButton("Add to LONG");
  expect(submitted).toEqual([]);
});

it("does not submit a confirmed perp add after the market order limit drops below its delta notional while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  renderPerpRebalancePanel(harness, 3000, submitted, [], higherLimitMarket);
  setAmount(harness, "2100");
  clickButton("Add to LONG");

  renderPerpRebalancePanel(harness, 3000, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([]);
  expect(container()?.textContent).toContain("market limit");
});

it("blocks a perp flip whose delta notional exceeds the market order limit (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  renderPerpRebalancePanel(harness, 3000, submitted);
  clickButton("Flip");
  setAmount(harness, "2100");

  expect(buttonByText("Flip to SHORT 5x")?.disabled).toBe(true);
  expect(container()?.textContent).toContain("market limit");
  clickButton("Flip to SHORT 5x");
  expect(submitted).toEqual([]);
});
