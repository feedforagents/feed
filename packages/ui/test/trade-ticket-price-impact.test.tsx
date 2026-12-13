// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TradeTicket } from "../src/components/TradeTicket.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderTicket(priceImpactBps: number) {
  harness.render(
    <TradeTicket
      marketKind="perp"
      marketTitle="SAMALT perp"
      balancePts="1,000"
      ticker="SAMALT"
      perpPreview={{
        entryPriceCents: 10_000,
        liquidationPriceCents: 5_000,
        feeCents: 10,
        priceImpactBps,
      }}
      onSubmit={() => {}}
    />,
  );
  return harness.container?.textContent ?? "";
}

it("does not claim a price impact percentage for a non-finite impact", () => {
  for (const priceImpactBps of [Number.POSITIVE_INFINITY, Number.NaN]) {
    const text = renderTicket(priceImpactBps);
    expect(text).toContain("Est. fill");
    expect(text).not.toContain("Infinity%");
    expect(text).not.toContain("NaN%");
  }
});

it("still shows a finite positive price impact percentage", () => {
  expect(renderTicket(250)).toContain("(2.50%)");
  expect(renderTicket(0)).not.toContain("(0.00%)");
});
