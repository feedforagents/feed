// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { WalletPanel } from "../src/components/WalletPanel.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads non-finite WalletPanel ledger delta and balance values as zero", () => {
  harness.render(
    <WalletPanel
      summary={{
        equityPts: 100,
        cashPts: 100,
        openPositionsValuePts: 0,
        netProfitPts: 0,
        feesPaidPts: 0,
      }}
      pnlHistory={[]}
      pnlTimeRange="1D"
      onPnlTimeRangeChange={() => {}}
      openPositions={[]}
      closedPositions={[]}
      ledgerEntries={[
        {
          id: "l1",
          timestampLabel: "now",
          eventLabel: "Fee",
          deltaPts: Number.NaN,
          balanceAfterPts: Number.POSITIVE_INFINITY,
        },
      ]}
    />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("0 pts");
  expect(text).not.toContain("NaN");
  expect(text).not.toContain("Infinity");
});
