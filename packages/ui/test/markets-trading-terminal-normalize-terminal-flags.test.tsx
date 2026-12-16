// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { MarketsTradingTerminal } from "../src/components/MarketsTradingTerminal.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const market = { kind: "prediction", data: { id: "m1", question: "Will it rain?", yesOddsPct: 50, yesShares: 100, noShares: 100, probabilityHistory: [] } } as never;
const render = (flags: Record<string, unknown>) => harness.render(<MarketsTradingTerminal market={market} balancePts={100} timeRange="1D" onTimeRangeChange={() => {}} {...(flags as never)} />);
it('reads MarketsTradingTerminal terminal flags "false" as loaded, unsubmitted and sidebarless', () => {
  render({ tradesLoading: "false", chartLoading: "false", submitting: "false", showPositionsSidebar: "false", confirmBeforeSubmit: "false" });
  expect(harness.container?.innerHTML).not.toContain('aria-label="Open positions"');
  render({});
  expect(harness.container?.innerHTML).toContain('aria-label="Open positions"');
  render({ showPositionsSidebar: " TRUE " });
  expect(harness.container?.innerHTML).toContain('aria-label="Open positions"');
});
