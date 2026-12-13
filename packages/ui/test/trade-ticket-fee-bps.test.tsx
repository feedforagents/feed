// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeTicket } from "../src/components/TradeTicket.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderTicket(feeBps: number) {
  harness.render(
    <TradeTicket
      marketKind="prediction"
      marketTitle="Will it rain?"
      balancePts="1,000"
      feeBps={feeBps}
      onSubmit={() => {}}
    />,
  );
  return harness.container?.textContent ?? "";
}

it("falls back to the default 10 bps fee for a non-finite feeBps", () => {
  for (const feeBps of [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NaN]) {
    const text = renderTicket(feeBps);
    expect(text).toContain("Fee (10 bps)");
    expect(text).not.toContain("Infinity");
    expect(text).not.toContain("NaN");
  }
});

it("still shows a finite fee unchanged", () => {
  expect(renderTicket(25)).toContain("Fee (25 bps)");
});
