// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardTable } from "../src/components/LeaderboardTable.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const row = (isNpc: unknown, isFollowing: unknown) => [{ rank: 1, accountId: "a1", displayName: "Ada", handle: "ada", netProfitPts: 10, winRatePct: 50, volumePts: 20, isNpc, isFollowing }] as never;
it('reads LeaderboardTable isNpc/isFollowing "false" as unverified and unfollowed', () => {
  harness.render(<LeaderboardTable rows={row("false", "false")} onFollow={() => {}} />);
  expect(harness.container?.textContent).toContain("Follow");
  expect(harness.container?.textContent).not.toContain("Following");
  expect(harness.container?.innerHTML).not.toContain("Verified character");
  harness.render(<LeaderboardTable rows={row(" TRUE ", "true")} onFollow={() => {}} />);
  expect(harness.container?.textContent).toContain("Following");
  expect(harness.container?.innerHTML).toContain("Verified character");
});
