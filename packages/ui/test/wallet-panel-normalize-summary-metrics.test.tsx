// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { WalletPanel } from "../src/components/WalletPanel.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads non-finite WalletPanel summary metrics as zero and omits a non-finite roiPct", () => {
  harness.render(
    <WalletPanel
      summary={{
        equityPts: Number.NaN,
        cashPts: 10,
        openPositionsValuePts: 5,
        netProfitPts: Number.POSITIVE_INFINITY,
        roiPct: Number.NaN,
        feesPaidPts: Number.NaN,
      }}
      pnlHistory={[]}
      pnlTimeRange="1D"
      onPnlTimeRangeChange={() => {}}
      openPositions={[]}
      closedPositions={[]}
      ledgerEntries={[]}
    />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("0 pts");
  expect(text).not.toContain("NaN");
  expect(text).not.toContain("Infinity");
});
