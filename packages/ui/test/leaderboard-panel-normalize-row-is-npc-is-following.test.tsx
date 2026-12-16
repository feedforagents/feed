// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardPanel } from "../src/components/LeaderboardPanel.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const row = (isNpc: unknown, isFollowing: unknown) => [{ rank: 1, accountId: "a1", displayName: "Ada", handle: "ada", netProfitPts: 10, winRatePct: 50, volumePts: 20, isNpc, isFollowing }] as never;
const render = (rows: never) => harness.render(<LeaderboardPanel rows={rows} audience="all" onAudienceChange={() => {}} timeframe="7D" onTimeframeChange={() => {}} page={1} totalPages={1} onPageChange={() => {}} onFollow={() => {}} />);
it('reads LeaderboardPanel row isNpc/isFollowing "false" as unverified and unfollowed', () => {
  render(row("false", "false"));
  expect(harness.container?.textContent).toContain("Follow");
  expect(harness.container?.textContent).not.toContain("Following");
  expect(harness.container?.innerHTML).not.toContain("Verified character");
  render(row(" TRUE ", "true"));
  expect(harness.container?.textContent).toContain("Following");
  expect(harness.container?.innerHTML).toContain("Verified character");
});
