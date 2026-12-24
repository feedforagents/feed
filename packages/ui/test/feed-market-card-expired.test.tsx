// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { FeedMarketCard } from "../src/components/FeedMarketCard.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("offers no buy buttons on an expired market card (spec/markets/prediction.md, \"Resolved, cancelled, held, and expired markets allow no trades, and duplicate resolution pays nothing extra\")", () => {
  harness.render(
    <FeedMarketCard
      marketId="mkt-expired"
      question="Will it rain tomorrow?"
      yesOddsPct={62}
      status="expired"
      onOpen={() => {}}
      onQuickTrade={() => {}}
    />,
  );

  expect(harness.container?.textContent).not.toContain("BUY YES");
  expect(harness.container?.textContent).not.toContain("BUY NO");
  expect(harness.container?.textContent).toContain("Trading Closed");
});

it("still offers buy buttons on an active market card (spec/markets/prediction.md, \"Resolved, cancelled, held, and expired markets allow no trades, and duplicate resolution pays nothing extra\")", () => {
  harness.render(
    <FeedMarketCard
      marketId="mkt-open"
      question="Will it rain tomorrow?"
      yesOddsPct={62}
      status="active"
      onOpen={() => {}}
      onQuickTrade={() => {}}
    />,
  );

  expect(harness.container?.textContent).toContain("BUY YES");
  expect(harness.container?.textContent).toContain("BUY NO");
});

it("volume promotes to millions instead of rounding to 1000.0k", () => {
  harness.render(
    <FeedMarketCard
      marketId="mkt-boundary"
      question="Will it rain tomorrow?"
      yesOddsPct={62}
      status="active"
      volumePts={999_999}
      onOpen={() => {}}
      onQuickTrade={() => {}}
    />,
  );

  expect(harness.container?.textContent).toContain("Vol 1.0M pts");
  expect(harness.container?.textContent).not.toContain("1000.0k pts");
});
