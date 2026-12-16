// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { MarketsDashboard } from "../src/components/MarketsDashboard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const view = (isFavorite?: unknown) => (
  <MarketsDashboard perpMarkets={[]} predictionMarkets={[{ id: "pred-x", question: "Will it rain?", yesOddsPct: 55, liquidityPts: 10000, endsAtLabel: "2d 4h", status: "active" as const, isFavorite: isFavorite as never }]} defaultTab="predictions" onSelectMarket={() => {}} onToggleFavorite={() => {}} />
);
const star = () => harness.container?.querySelector<HTMLButtonElement>("button[aria-label*='watchlist']");
it('reads MarketsDashboard isFavorite "false" as unstarred and "true" as starred', () => {
  harness.render(view("false"));
  expect(star()?.getAttribute("aria-label")).toContain("Add Will it rain? to watchlist");
  expect(star()?.getAttribute("aria-pressed")).toBe("false");
  harness.render(view(" TRUE "));
  expect(star()?.getAttribute("aria-label")).toContain("Remove Will it rain? from watchlist");
  expect(star()?.getAttribute("aria-pressed")).toBe("true");
  harness.render(view());
  expect(star()?.getAttribute("aria-label")).toContain("Add Will it rain? to watchlist");
});
