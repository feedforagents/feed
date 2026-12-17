// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { WalletPanel } from "../src/components/WalletPanel.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a WalletPanel position side cased or padded as the side it names", () => {
  harness.render(
    <WalletPanel
      summary={{ equityPts: 100, cashPts: 90, openPositionsValuePts: 10, netProfitPts: 0, feesPaidPts: 0 }}
      pnlHistory={[]}
      pnlTimeRange="1D"
      onPnlTimeRangeChange={() => {}}
      openPositions={[{ id: "p1", kind: " PERP " as never, marketLabel: "BTC", side: " long " as never, sizeLabel: "1", entryLabel: "1", markLabel: "2", pnlPts: 1, pnlPct: 1 }]}
      closedPositions={[]}
      ledgerEntries={[]}
    />,
  );
  expect(harness.container?.innerHTML).toContain(">Long<");
  expect(harness.container?.innerHTML).toContain("bg-ok/15");
  expect(harness.container?.innerHTML).not.toContain(" long ");
});
