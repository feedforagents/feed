// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { FeedMarketCard } from "../src/components/FeedMarketCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads FeedMarketCard status " RESOLVED ", outcome " YES " and variant " EMBEDDED " as resolved embedded', () => {
  harness.render(<FeedMarketCard marketId="m1" question="Will it?" yesOddsPct={40} status={" RESOLVED " as never} resolvedOutcome={" YES " as never} variant={" EMBEDDED " as never} />);
  expect(harness.container?.innerHTML).toContain("Resolved YES");
  expect(harness.container?.innerHTML).toContain("YES 100%");
  expect(harness.container?.innerHTML).toContain("rounded-lg");
  expect(harness.container?.innerHTML).not.toContain("BUY YES");
  harness.render(<FeedMarketCard marketId="m1" question="Will it?" yesOddsPct={40} status={"sideways" as never} resolvedOutcome={"maybe" as never} variant={"wide" as never} />);
  expect(harness.container?.innerHTML).toContain("BUY YES");
  expect(harness.container?.innerHTML).not.toContain("Resolved");
});
