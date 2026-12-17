// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { WalletPanel } from "../src/components/WalletPanel.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a WalletPanel pnlTimeRange cased or padded as the range it names", () => {
  harness.render(
    <WalletPanel
      summary={{ equityPts: 100, cashPts: 90, openPositionsValuePts: 10, netProfitPts: 0, feesPaidPts: 0 }}
      pnlHistory={[]}
      pnlTimeRange={" 1w " as never}
      onPnlTimeRangeChange={() => {}}
      openPositions={[]}
      closedPositions={[]}
      ledgerEntries={[]}
    />,
  );
  const html = harness.container?.innerHTML ?? "";
  expect(html).toContain('aria-pressed="true"');
  expect(html).toContain(">1W<");
});
