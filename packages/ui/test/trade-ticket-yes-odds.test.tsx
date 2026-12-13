// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeTicket } from "../src/components/TradeTicket.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderTicket(yesOddsPct: number) {
  harness.render(
    <TradeTicket
      marketKind="prediction"
      marketTitle="Will it rain?"
      balancePts="1,000"
      defaultAction="Sell"
      yesOddsPct={yesOddsPct}
      onSubmit={() => {}}
    />,
  );
  return harness.container?.textContent ?? "";
}

it("falls back to the default 50% odds for a non-finite yesOddsPct", () => {
  for (const yesOddsPct of [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NaN]) {
    const text = renderTicket(yesOddsPct);
    expect(text).toContain("50%");
    expect(text).not.toContain("Infinity");
    expect(text).not.toContain("NaN");
  }
});

it("still shows finite odds unchanged", () => {
  expect(renderTicket(63)).toContain("63%");
});
