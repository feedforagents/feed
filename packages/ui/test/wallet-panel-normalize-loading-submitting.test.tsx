// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { WalletPanel } from "../src/components/WalletPanel.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const summary = { equityPts: 100, cashPts: 90, openPositionsValuePts: 10, netProfitPts: 0, feesPaidPts: 0 };
const position = { id: "p1", kind: "perp" as const, marketLabel: "BTC", side: "Long" as const, sizeLabel: "1", entryLabel: "1", markLabel: "1", pnlPts: 0, pnlPct: 0 };
const view = (extra: Record<string, unknown>) => (
  <WalletPanel summary={summary} pnlHistory={[]} pnlTimeRange="ALL" onPnlTimeRangeChange={() => {}} openPositions={[position]} closedPositions={[]} ledgerEntries={[]} onClosePosition={() => {}} {...extra} />
);
const closeBtn = () => [...(harness.container?.querySelectorAll("button") ?? [])].find((b) => b.textContent === "Close") as HTMLButtonElement | undefined;
it('reads WalletPanel loading/submitting "false" as loaded and closable and "true" as busy', () => {
  harness.render(view({ loading: "false", submitting: "false" }));
  expect(harness.container?.textContent).toContain("Total Portfolio Value");
  expect(closeBtn()?.disabled).toBe(false);
  harness.render(view({ submitting: " TRUE " }));
  expect(closeBtn()?.disabled).toBe(true);
  harness.render(view({ loading: " TRUE " }));
  expect(harness.container?.textContent).not.toContain("Total Portfolio Value");
  harness.render(view({}));
  expect(harness.container?.textContent).toContain("Total Portfolio Value");
  expect(closeBtn()?.disabled).toBe(false);
});
