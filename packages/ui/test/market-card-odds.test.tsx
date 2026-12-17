// @vitest-environment happy-dom
import { expect, test } from "vitest";
import { MarketCard } from "../src/components/MarketCard.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

test("a prediction card with non-finite YES odds shows an even split instead of NaN percent", () => {
  harness.render(
    <MarketCard
      market={{
        kind: "prediction",
        id: "m1",
        question: "Will it rain?",
        timeframe: "1d",
        phase: "Trading",
        yesOddsPct: Number.NaN,
        liquidityPts: "100 pts",
      }}
    />,
  );
  expect(harness.container?.textContent).toContain("YES 50%");
  expect(harness.container?.textContent).toContain("NO 50%");
  expect(harness.container?.textContent).not.toContain("NaN");
});
