// @vitest-environment happy-dom
import { expect, it } from "vitest";
import type { PerpOpenOrderInput, PerpRebalanceOrderInput } from "../src/components/MarketsTradingTerminal.tsx";
import { buttonByText, clickButton, setAmount } from "./dom-helpers.ts";
import { renderPerpOpenPanel, renderPerpRebalancePanel } from "./perp-panel-helpers.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const container = () => harness.container;

it("does not submit a confirmed perp open after the balance drops below the required margin and fee while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPerpOpenPanel(harness, 100, submitted);
  setAmount(harness, "80");
  clickButton("Open Long 5x");

  renderPerpOpenPanel(harness, 80.39, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([]);
  expect(container()?.textContent).toContain("Insufficient balance");
});

it("submits the confirmed perp open while the balance still covers the required margin and fee (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPerpOpenPanel(harness, 100, submitted);
  setAmount(harness, "80");
  clickButton("Open Long 5x");

  renderPerpOpenPanel(harness, 80.4, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([{ ticker: "SAMALT", side: "long", marginPts: 80, notionalPts: 400, leverage: 5 }]);
});

it("opens a perp when the balance exactly covers the margin and fee (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPerpOpenPanel(harness, 0.57, submitted);
  clickButton("20x");
  setAmount(harness, "0.55");
  clickButton("Open Long 20x");
  clickButton("Confirm Trade");

  expect(submitted).toEqual([{ ticker: "SAMALT", side: "long", marginPts: 0.55, notionalPts: 11, leverage: 20 }]);
});

it("does not submit a confirmed perp add after the balance drops below the required margin and fee while the confirmation is open (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  renderPerpRebalancePanel(harness, 100, submitted);
  setAmount(harness, "80");
  clickButton("Add to LONG");

  renderPerpRebalancePanel(harness, 80.39, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toEqual([]);
  expect(container()?.textContent).toContain("Insufficient available balance");
});

it("submits the confirmed perp add while the balance still covers the required margin and fee (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  renderPerpRebalancePanel(harness, 100, submitted);
  setAmount(harness, "80");
  clickButton("Add to LONG");

  renderPerpRebalancePanel(harness, 80.4, submitted);
  clickButton("Confirm Trade");

  expect(submitted).toHaveLength(1);
  expect(submitted[0]?.marginPts).toBe(80);
});

it("submits a confirmed perp reduce with no available balance (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  renderPerpRebalancePanel(harness, 0, submitted);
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
  renderPerpRebalancePanel(harness, 0, submitted, closed);
  clickButton("Close");
  clickButton("Close LONG $SAMALT");
  clickButton("Confirm Trade");

  expect(closed).toEqual(["pos-1"]);
  expect(submitted).toEqual([]);
});

it("blocks a perp open while the balance is unknown without claiming insufficiency (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpOpenOrderInput[] = [];
  renderPerpOpenPanel(harness, null, submitted);
  setAmount(harness, "80");

  expect(buttonByText("Open Long 5x")?.disabled).toBe(true);
  expect(container()?.textContent).not.toContain("Insufficient balance");
  expect(submitted).toEqual([]);
});

it("blocks a perp add while the balance is unknown without claiming insufficiency (spec/markets/spotPerp.md, \"Story: Open and close perpetuals up to 20x leverage\")", () => {
  const submitted: PerpRebalanceOrderInput[] = [];
  renderPerpRebalancePanel(harness, null, submitted);
  setAmount(harness, "80");

  expect(buttonByText("Add to LONG")?.disabled).toBe(true);
  expect(container()?.textContent).not.toContain("Insufficient available balance");
  expect(submitted).toEqual([]);
});
