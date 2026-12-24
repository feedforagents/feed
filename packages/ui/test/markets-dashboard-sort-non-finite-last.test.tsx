// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { MarketsDashboard, type PerpMarketRow } from "../src/components/MarketsDashboard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const row = (ticker: string, volume24h: number): PerpMarketRow => ({
  ticker,
  name: ticker,
  currentPrice: 100,
  changePercent24h: 0,
  volume24h,
  openInterest: 0,
  fundingRatePct: 0,
});
it("MarketsDashboard sorts rows with non-finite volume last", () => {
  harness.render(
    <MarketsDashboard
      perpMarkets={[row("NANVOL", Number.NaN), row("LOWVOL", 10), row("HIGHVOL", 100)]}
      predictionMarkets={[]}
      onSelectMarket={() => {}}
    />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text.indexOf("HIGHVOL")).toBeLessThan(text.indexOf("LOWVOL"));
  expect(text.indexOf("LOWVOL")).toBeLessThan(text.indexOf("NANVOL"));
});
