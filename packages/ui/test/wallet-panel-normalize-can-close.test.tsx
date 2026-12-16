// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { WalletPanel } from "../src/components/WalletPanel.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const summary = { equityPts: 100, cashPts: 90, openPositionsValuePts: 10, netProfitPts: 0, feesPaidPts: 0 };
const view = (canClose?: unknown) => (
  <WalletPanel summary={summary} pnlHistory={[]} pnlTimeRange="ALL" onPnlTimeRangeChange={() => {}} openPositions={[{ id: "p1", kind: "perp" as const, marketLabel: "BTC", side: "Long" as const, sizeLabel: "1", entryLabel: "1", markLabel: "1", pnlPts: 0, pnlPct: 0, canClose: canClose as never }]} closedPositions={[]} ledgerEntries={[]} onClosePosition={() => {}} />
);
const hasClose = () => [...(harness.container?.querySelectorAll("button") ?? [])].some((b) => b.textContent === "Close");
it('reads WalletPanel canClose "false" as awaiting resolution and "true"/absent as closable', () => {
  harness.render(view("false"));
  expect(hasClose()).toBe(false);
  expect(harness.container?.textContent).toContain("Awaiting resolution");
  harness.render(view(" TRUE "));
  expect(hasClose()).toBe(true);
  harness.render(view());
  expect(hasClose()).toBe(true);
});
