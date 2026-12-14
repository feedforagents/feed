// @vitest-environment happy-dom
import { expect, it } from "vitest";
import {
  WalletPanel,
  type WalletClosedPosition,
  type WalletOpenPosition,
  type WalletPanelProps,
} from "../src/components/WalletPanel.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const text = () => document.body.textContent ?? "";
const closed = (id: string): WalletClosedPosition => ({
  id,
  kind: "perp",
  marketLabel: `Closed-${id}`,
  side: "Long",
  realizedPnlPts: 1,
  realizedPnlPct: 1,
  closedAtLabel: "today",
});
const open = (over: Partial<WalletOpenPosition> = {}): WalletOpenPosition => ({
  id: "o1",
  kind: "perp",
  marketLabel: "BTC",
  side: "Long",
  sizeLabel: "1",
  entryLabel: "$100",
  markLabel: "$110",
  pnlPts: 1,
  pnlPct: 1,
  ...over,
});
const render = (over: Partial<WalletPanelProps> = {}) =>
  harness.render(
    <WalletPanel
      summary={{ equityPts: 100, cashPts: 100, openPositionsValuePts: 0, netProfitPts: 0, feesPaidPts: 0 }}
      pnlHistory={[]}
      pnlTimeRange="ALL"
      onPnlTimeRangeChange={() => {}}
      openPositions={[]}
      closedPositions={[]}
      ledgerEntries={[]}
      {...over}
    />,
  );

it("falls back to the default closed page size for non-finite or sub-one values", () => {
  const positions = ["a", "b", "c", "d", "e", "f", "g", "h"].map(closed);
  for (const closedPageSize of [Number.NaN, 0, -2, Number.POSITIVE_INFINITY]) {
    render({ closedPositions: positions, closedPageSize });
    expect(text()).toContain("Closed-a");
    expect(text()).toContain("Closed-f");
    expect(text()).not.toContain("Closed-g");
    expect(text()).toContain("Page 1 of 2");
  }
});

it("hides invalid leverage, a blank liquidation label, and a blank error", () => {
  render({
    error: "   ",
    openPositions: [open({ leverage: Number.POSITIVE_INFINITY, liquidationLabel: "   " })],
  });
  expect(text()).not.toContain("Infinityx");
  expect(text()).not.toContain("Liq");
  expect(document.querySelector('[role="alert"]')).toBeNull();
});

it("trims padded labels and keeps valid fractional leverage", () => {
  render({
    error: "  boom  ",
    openPositions: [open({ leverage: 2.5, liquidationLabel: "  $90  " })],
  });
  expect(text()).toContain("2.5x");
  expect(text()).toContain("Liq $90");
  expect(text()).toContain("boom");
});
