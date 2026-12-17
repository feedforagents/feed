// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardTable } from "../src/components/LeaderboardTable.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const rows = [{ accountId: "a1", rank: 1, displayName: "Ada", handle: "ada", netProfitPts: 10, winRatePct: 50, volumePts: 100 }];
it("reads LeaderboardTable scope, sortBy and sortDir cased or padded as the values they name", () => {
  harness.render(<LeaderboardTable rows={rows as never} scope={" CHARACTERS " as never} onScopeChange={() => {}} totalCount={1} sortBy={" NETPROFIT " as never} sortDir={" ASCENDING " as never} onSort={() => {}} />);
  expect(harness.container?.innerHTML).toContain("1 character");
  expect(harness.container?.innerHTML).toContain('aria-sort="ascending"');
  harness.render(<LeaderboardTable rows={rows as never} scope={"sideways" as never} onScopeChange={() => {}} totalCount={2} />);
  expect(harness.container?.innerHTML).toContain("2 players");
});
