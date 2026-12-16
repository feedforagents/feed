// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AssetTradesFeed } from "../src/components/MarketsTradingTerminal.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const trade = (isNpc: unknown) => [{ id: "t1", displayName: "Ada", handle: "ada", isNpc, actionLabel: "BUY YES", tone: "ok", amountPts: 10, priceLabel: "50%", timeAgoLabel: "1m ago" }] as never;
it('reads AssetTradesFeed trade isNpc "false" as human and "true" as NPC', () => {
  harness.render(<AssetTradesFeed trades={trade("false")} />);
  expect(harness.container?.innerHTML).not.toContain("NPC trader");
  harness.render(<AssetTradesFeed trades={trade(" TRUE ")} />);
  expect(harness.container?.innerHTML).toContain("NPC trader");
});
