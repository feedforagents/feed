// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { FeedMarketCard } from "../src/components/FeedMarketCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("FeedMarketCard draws an out-of-order sparkline in time order", () => {
  harness.render(
    <FeedMarketCard
      marketId="mkt-order"
      question="Will it rain tomorrow?"
      yesOddsPct={50}
      sparkline={[
        { time: 1700003600, yesProbability: 0.9 },
        { time: 1700000000000, yesProbability: 0.1 },
        { time: 1700007200, yesProbability: 0.5 },
      ]}
    />,
  );
  const paths = [...(harness.container?.querySelectorAll("path") ?? [])].map((p) => p.getAttribute("d") ?? "");
  expect(paths.some((d) => d.includes("M4.0,69.2 L130.0,14.8 L256.0,42.0"))).toBe(true);
});
