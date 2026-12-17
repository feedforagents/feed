// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { MarketsDashboard } from "../src/components/MarketsDashboard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads non-finite MarketsDashboard perp change and funding as zero percent", () => {
  harness.render(
    <MarketsDashboard
      perpMarkets={[
        {
          ticker: "ABC",
          name: "ABC Org",
          currentPrice: 10,
          changePercent24h: Number.NaN,
          volume24h: 100,
          openInterest: 50,
          fundingRatePct: Number.POSITIVE_INFINITY,
        },
      ]}
      predictionMarkets={[]}
      onSelectMarket={() => {}}
    />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("+0.00%");
  expect(text).toContain("+0.0000%");
  expect(text).not.toContain("NaN");
  expect(text).not.toContain("Infinity");
});
