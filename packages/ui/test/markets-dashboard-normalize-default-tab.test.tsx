// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { MarketsDashboard } from "../src/components/MarketsDashboard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a MarketsDashboard defaultTab cased or padded as the tab it names", () => {
  harness.render(
    <MarketsDashboard
      perpMarkets={[]}
      predictionMarkets={[{ id: "m1", question: "Will it snow?", yesOddsPct: 40, liquidityPts: 50, endsAtLabel: "3d", status: "active" }] as never}
      defaultTab={" PREDICTIONS " as never}
      onSelectMarket={() => {}}
    />,
  );
  expect(harness.container?.textContent).toContain("Will it snow?");
});
