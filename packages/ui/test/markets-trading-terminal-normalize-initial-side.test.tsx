// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PredictionOrderPanel } from "../src/components/MarketsTradingTerminal.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a PredictionOrderPanel initialSide cased or padded as the side it names", () => {
  harness.render(
    <PredictionOrderPanel
      market={{ id: "m1", question: "Q?", yesOddsPct: 60, yesShares: 1000, noShares: 1000, probabilityHistory: [] }}
      balancePts={100}
      initialSide={" no " as never}
      onSubmitOrder={() => {}}
    />,
  );
  const html = harness.container?.innerHTML ?? "";
  expect(html).toContain("NO 40%");
  expect(html.match(/aria-checked="true"/g)).toHaveLength(2);
});
