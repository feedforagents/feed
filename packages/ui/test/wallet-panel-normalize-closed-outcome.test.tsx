// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { WalletPanel } from "../src/components/WalletPanel.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const summary = { equityPts: 100, cashPts: 90, openPositionsValuePts: 10, netProfitPts: 0, feesPaidPts: 0 };
const view = (outcome: unknown) => (
  <WalletPanel summary={summary} pnlHistory={[]} pnlTimeRange="ALL" onPnlTimeRangeChange={() => {}} openPositions={[]} closedPositions={[{ id: "c1", kind: "perp" as const, marketLabel: "BTC", side: "Long" as const, realizedPnlPts: 5, realizedPnlPct: 5, closedAtLabel: "now", outcome: outcome as never }]} ledgerEntries={[]} />
);
it('reads WalletPanel closed outcome cased or padded as the outcome it names', () => {
  harness.render(view(" CANCELLED "));
  expect(harness.container?.textContent).toContain("Cancelled");
  harness.render(view(" EVEN "));
  expect(harness.container?.textContent).toContain("Even");
  harness.render(view("sideways"));
  expect(harness.container?.textContent).not.toContain("Cancelled");
  expect(harness.container?.textContent).not.toContain("Even");
});
