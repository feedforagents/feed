// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { MarketsDashboard } from "../src/components/MarketsDashboard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const search = () => harness.container?.querySelector<HTMLInputElement>("input[aria-label='Search markets']");
const row = { id: "pred-x", question: "Will it rain?", yesOddsPct: 55, liquidityPts: 10000, endsAtLabel: "2d 4h", status: "active" as const };
it('reads MarketsDashboard loading/disabled "false" as loaded and interactive, "true" as busy', () => {
  harness.render(<MarketsDashboard perpMarkets={[]} predictionMarkets={[row]} defaultTab="predictions" onSelectMarket={() => {}} loading={"false" as never} disabled={"false" as never} />);
  expect(search()?.disabled).toBe(false);
  expect(harness.container?.querySelector("[aria-busy='true']")).toBeNull();
  expect(harness.container?.textContent).toContain("Will it rain?");
  harness.render(<MarketsDashboard perpMarkets={[]} predictionMarkets={[row]} defaultTab="predictions" onSelectMarket={() => {}} loading={" TRUE " as never} />);
  expect(search()?.disabled).toBe(true);
  expect(harness.container?.querySelector("[aria-busy='true']")).not.toBeNull();
  harness.render(<MarketsDashboard perpMarkets={[]} predictionMarkets={[row]} defaultTab="predictions" onSelectMarket={() => {}} />);
  expect(search()?.disabled).toBe(false);
});
