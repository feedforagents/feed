// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { FeedMarketCard } from "../src/components/FeedMarketCard.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("does not call a resolved market NO when its outcome is not known yet", () => {
  harness.render(
    <FeedMarketCard
      marketId="mkt-resolved-unknown"
      question="Will it rain tomorrow?"
      yesOddsPct={62}
      status="resolved"
      resolvedOutcome={null}
      onOpen={() => {}}
    />,
  );

  expect(harness.container?.textContent).toContain("Resolved");
  expect(harness.container?.textContent).not.toContain("Resolved NO");
  expect(harness.container?.textContent).not.toContain("BUY YES");
});

it("still names the winning side when the outcome is known", () => {
  harness.render(
    <FeedMarketCard
      marketId="mkt-resolved-no"
      question="Will it rain tomorrow?"
      yesOddsPct={62}
      status="resolved"
      resolvedOutcome="no"
      onOpen={() => {}}
    />,
  );

  expect(harness.container?.textContent).toContain("Resolved NO");
});
