// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AssetTradesFeed } from "../src/components/MarketsTradingTerminal.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads AssetTradesFeed loading "false" as loaded, "true" as skeleton rows', () => {
  harness.render(<AssetTradesFeed trades={[]} loading={"false" as never} />);
  expect(harness.container?.textContent).toContain("No recent trades on this market yet.");
  harness.render(<AssetTradesFeed trades={[]} loading={" TRUE " as never} />);
  expect(harness.container?.textContent).not.toContain("No recent trades on this market yet.");
  harness.render(<AssetTradesFeed trades={[]} />);
  expect(harness.container?.textContent).toContain("No recent trades on this market yet.");
});
