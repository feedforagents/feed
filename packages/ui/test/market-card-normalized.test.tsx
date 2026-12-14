// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { MarketCard, type MarketCardData } from "../src/components/MarketCard.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const prediction = (over: Partial<Extract<MarketCardData, { kind: "prediction" }>> = {}): MarketCardData => ({
  kind: "prediction",
  id: "m1",
  question: "Will it rain?",
  timeframe: "24h",
  phase: "Trading",
  yesOddsPct: 63.6,
  liquidityPts: "1,000 pts",
  ...over,
});
const perp = (over: Partial<Extract<MarketCardData, { kind: "perp" }>> = {}): MarketCardData => ({
  kind: "perp",
  id: "p1",
  ticker: "BTC",
  name: "Bitcoin perp",
  indexPricePts: "100 pts",
  markPricePts: "101 pts",
  fundingRatePct: "0.01%",
  openInterestPts: "5,000 pts",
  ...over,
});
const text = () => document.body.textContent ?? "";

it("falls back to even odds for a non-finite yesOddsPct", () => {
  harness.render(<MarketCard market={prediction({ yesOddsPct: Number.NaN })} />);
  expect(text()).toContain("YES 50%");
  expect(text()).toContain("NO 50%");
  expect(text()).not.toContain("NaN");
  harness.render(<MarketCard market={prediction({ yesOddsPct: Number.POSITIVE_INFINITY })} />);
  expect(text()).toContain("YES 50%");
});

it("keeps finite odds clamped and rounded as before", () => {
  harness.render(<MarketCard market={prediction()} />);
  expect(text()).toContain("YES 64%");
  expect(text()).toContain("NO 36%");
});

it("treats blank prediction category, description, closes-in, and volume as absent", () => {
  harness.render(
    <MarketCard market={prediction({ category: "   ", description: "  ", closesIn: " ", volume24hPts: "   " })} />,
  );
  expect(text()).not.toContain("24h Vol");
  harness.render(<MarketCard market={prediction({ category: "  Crypto  ", volume24hPts: "  10 pts " })} />);
  expect(text()).toContain("Crypto");
  expect(text()).toContain("24h Vol 10 pts");
});

it("falls back to the 20x cap for a non-finite or sub-1 maxLeverage and floors a fractional one", () => {
  harness.render(<MarketCard market={perp({ maxLeverage: Number.NaN })} />);
  expect(text()).toContain("Max 20x");
  harness.render(<MarketCard market={perp({ maxLeverage: 0 })} />);
  expect(text()).toContain("Max 20x");
  harness.render(<MarketCard market={perp({ maxLeverage: 10.9 })} />);
  expect(text()).toContain("Max 10x");
});

it("hides a non-finite 24h change instead of rendering NaN%", () => {
  harness.render(<MarketCard market={perp({ change24hPct: Number.NaN })} />);
  expect(text()).not.toContain("NaN");
  harness.render(<MarketCard market={perp({ change24hPct: -2.5 })} />);
  expect(text()).toContain("-2.5%");
});

it("does not let a blank perp volume shadow open interest", () => {
  harness.render(<MarketCard market={perp({ volume24hPts: "   " })} />);
  expect(text()).toContain("Open Interest");
  expect(text()).toContain("5,000 pts");
});
