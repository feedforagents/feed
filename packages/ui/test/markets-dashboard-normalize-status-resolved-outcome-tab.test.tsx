// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { MarketsDashboard } from "../src/components/MarketsDashboard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const prediction = [{ id: "m1", question: "Will it rain?", yesOddsPct: 60, liquidityPts: 100, endsAtLabel: "2d", status: " Resolved ", resolvedOutcome: " YES " }] as never;
it("reads cased/padded MarketsDashboard status and tab as resolved predictions", () => {
  harness.render(<MarketsDashboard perpMarkets={[]} predictionMarkets={prediction} tab={" PREDICTIONS " as never} onSelectMarket={() => {}} />);
  // A resolved market is closed, so the default Active filter hides it instead of listing it as active.
  expect(harness.container?.textContent).not.toContain("Will it rain?");
  harness.render(<MarketsDashboard perpMarkets={[]} predictionMarkets={[{ id: "m2", question: "Will it snow?", yesOddsPct: 40, liquidityPts: 50, endsAtLabel: "3d", status: " ACTIVE " }] as never} tab={"predictions" as never} onSelectMarket={() => {}} />);
  expect(harness.container?.textContent).toContain("Will it snow?");
});
