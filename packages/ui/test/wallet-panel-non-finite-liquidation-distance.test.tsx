// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { WalletPanel, type WalletOpenPosition } from "../src/components/WalletPanel.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const position = (liquidationDistancePct: number): WalletOpenPosition => ({
  id: "pos-1",
  kind: "perp",
  marketLabel: "BTC",
  side: "Long",
  sizeLabel: "10 pts",
  entryLabel: "100",
  markLabel: "100",
  pnlPts: 0,
  pnlPct: 0,
  liquidationLabel: "90",
  liquidationDistancePct,
});

const renderWallet = (liquidationDistancePct: number) =>
  harness.render(
    <WalletPanel
      summary={{ equityPts: 100, cashPts: 90, openPositionsValuePts: 10, netProfitPts: 0, feesPaidPts: 0 }}
      pnlHistory={[]}
      pnlTimeRange="1D"
      onPnlTimeRangeChange={() => {}}
      openPositions={[position(liquidationDistancePct)]}
      closedPositions={[]}
      ledgerEntries={[]}
    />,
  );

it("does not warn near liquidation for a non-finite distance", () => {
  for (const liquidationDistancePct of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    renderWallet(liquidationDistancePct);
    expect(harness.container?.textContent).not.toContain("Near liquidation");
    expect(harness.container?.textContent).not.toContain("Infinity% away");
  }
});

it("still warns for a finite distance under 5%, and not at 5%", () => {
  renderWallet(4.9);
  expect(harness.container?.textContent).toContain("Near liquidation (4.9% away).");
  renderWallet(5);
  expect(harness.container?.textContent).not.toContain("Near liquidation");
});
