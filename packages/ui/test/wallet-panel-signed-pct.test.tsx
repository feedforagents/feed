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
  pnlPts: pnlPct,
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

it("shows a sub-0.05% loss as +0.0%, never -0.0%", () => {
  renderWallet(-0.04);
  expect(harness.container?.textContent).toContain("+0.0%");
  expect(harness.container?.textContent).not.toContain("-0.0%");
});

it("still shows a loss that rounds to a tenth as negative", () => {
  renderWallet(-0.06);
  expect(harness.container?.textContent).toContain("-0.1%");
});
