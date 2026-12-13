// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeTicket } from "../src/components/TradeTicket.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderTicket(heldYesShares: number) {
  harness.render(
    <TradeTicket
      marketKind="prediction"
      marketTitle="Will it rain?"
      balancePts="1,000"
      defaultAction="Sell"
      heldYesShares={heldYesShares}
      onSubmit={() => {}}
    />,
  );
  return harness.container?.textContent ?? "";
}

it("does not claim held shares for a non-finite held balance", () => {
  for (const heldYesShares of [Number.POSITIVE_INFINITY, Number.NaN]) {
    const text = renderTicket(heldYesShares);
    expect(text).not.toContain("Held");
    expect(text).not.toContain("Infinity");
    expect(text).not.toContain("NaN");
  }
});

it("still shows a finite held balance", () => {
  expect(renderTicket(1234)).toContain("Held 12.34");
});
