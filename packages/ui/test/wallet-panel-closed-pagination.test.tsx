// @vitest-environment happy-dom
import { act } from "react";
import { expect, it } from "vitest";
import { WalletPanel, type WalletClosedPosition } from "../src/components/WalletPanel.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const container = () => harness.container;

function closedPosition(index: number): WalletClosedPosition {
  return {
    id: `closed-${index}`,
    kind: "perp",
    marketLabel: `Market ${index}`,
    side: "Long",
    realizedPnlPts: 1,
    realizedPnlPct: 1,
    closedAtLabel: "Dec 11",
    outcome: "won",
  };
}

function renderWallet(closedPositions: readonly WalletClosedPosition[]): void {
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
      pnlTimeRange="ALL"
      onPnlTimeRangeChange={() => {}}
      openPositions={[]}
      closedPositions={closedPositions}
      ledgerEntries={[]}
      closedPageSize={2}
    />,
  );
}

function clickButton(label: string): void {
  const button = [...(container()?.querySelectorAll("button") ?? [])].find(
    (candidate) => candidate.textContent?.trim() === label,
  );
  expect(button, `"${label}" button`).toBeDefined();
  act(() => {
    button?.click();
  });
}

it("Prev moves off the displayed page after the closed list shrinks under it", () => {
  renderWallet([1, 2, 3, 4, 5, 6].map(closedPosition));
  clickButton("Next");
  clickButton("Next");
  expect(container()?.textContent).toContain("Page 3 of 3");
  expect(container()?.textContent).toContain("Market 5");

  // The list is replaced by a shorter one (e.g. an account switch reloads it)
  // while the panel stays mounted: the display clamps to page 2 of 2.
  renderWallet([1, 2, 3].map(closedPosition));
  expect(container()?.textContent).toContain("Page 2 of 2");
  expect(container()?.textContent).toContain("Market 3");

  // One Prev click must reach page 1, not spend itself walking the stale
  // page state (3) back down to the page already on screen (2).
  clickButton("Prev");
  expect(container()?.textContent).toContain("Page 1 of 2");
  expect(container()?.textContent).toContain("Market 1");
  expect(container()?.textContent).not.toContain("Market 3");
});
