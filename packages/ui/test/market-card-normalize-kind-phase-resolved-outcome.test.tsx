// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { MarketCard } from "../src/components/MarketCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const market = { id: "m1", question: "Will it rain?", timeframe: "1d", yesOddsPct: 60, liquidityPts: "100" };
it('reads MarketCard kind/phase/resolvedOutcome cased or padded as the state they name', () => {
  harness.render(<MarketCard market={{ ...market, kind: " PREDICTION ", phase: " resolved ", resolvedOutcome: " yes " } as never} />);
  expect(harness.container?.textContent).toContain("Resolved: YES");
  harness.render(<MarketCard market={{ ...market, kind: "prediction", phase: "sideways", resolvedOutcome: "maybe" } as never} />);
  expect(harness.container?.textContent).toContain("Trading");
  expect(harness.container?.textContent).not.toContain("Resolved:");
});
