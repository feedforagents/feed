// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { FeedMarketCard } from "../src/components/FeedMarketCard.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("hides a NaN volume instead of rendering \"Vol NaN pts\"", () => {
  harness.render(
    <FeedMarketCard marketId="mkt-nan-vol" question="Will it rain tomorrow?" yesOddsPct={62} volumePts={Number.NaN} />,
  );

  expect(harness.container?.textContent).not.toContain("NaN");
  expect(harness.container?.textContent).not.toContain("Vol");
});

it("hides an infinite volume instead of rendering \"Vol InfinityM pts\"", () => {
  harness.render(
    <FeedMarketCard
      marketId="mkt-inf-vol"
      question="Will it rain tomorrow?"
      yesOddsPct={62}
      volumePts={Number.POSITIVE_INFINITY}
    />,
  );

  expect(harness.container?.textContent).not.toContain("Infinity");
  expect(harness.container?.textContent).not.toContain("Vol");
});

it("still shows a finite volume", () => {
  harness.render(
    <FeedMarketCard marketId="mkt-finite-vol" question="Will it rain tomorrow?" yesOddsPct={62} volumePts={1500} />,
  );

  expect(harness.container?.textContent).toContain("Vol 1.5k pts");
});
