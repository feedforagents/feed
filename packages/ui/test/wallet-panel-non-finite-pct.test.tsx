// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { WalletPanel, type WalletOpenPosition } from "../src/components/WalletPanel.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const position = (pnlPct: number): WalletOpenPosition => ({
  id: "pos-1",
  kind: "perp",
  marketLabel: "BTC",
  side: "Long",
  sizeLabel: "10 pts",
  entryLabel: "100",
  markLabel: "100",
  pnlPts: 0,
  pnlPct,
});

const renderWallet = (pnlPct: number) =>
  harness.render(
    <WalletPanel
      summary={{ equityPts: 100, cashPts: 90, openPositionsValuePts: 10, netProfitPts: 0, feesPaidPts: 0 }}
      pnlHistory={[]}
      pnlTimeRange="1D"
      onPnlTimeRangeChange={() => {}}
      openPositions={[position(pnlPct)]}
      closedPositions={[]}
      ledgerEntries={[]}
    />,
  );

it("shows a non-finite PnL percent as unknown, never NaN/Infinity%", () => {
  for (const pnlPct of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    renderWallet(pnlPct);
    expect(harness.container?.textContent).toContain("—%");
    expect(harness.container?.textContent).not.toContain("NaN%");
    expect(harness.container?.textContent).not.toContain("Infinity%");
  }
});

it("still formats finite PnL percents with their sign", () => {
  renderWallet(12.34);
  expect(harness.container?.textContent).toContain("+12.3%");
  renderWallet(-12.34);
  expect(harness.container?.textContent).toContain("-12.3%");
});
