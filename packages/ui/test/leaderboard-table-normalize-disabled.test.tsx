// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardTable } from "../src/components/LeaderboardTable.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const row = { rank: 1, accountId: "a1", displayName: "Ada", handle: "ada", netProfitPts: 1, winRatePct: 50, volumePts: 10 };
const followBtn = () => [...(harness.container?.querySelectorAll("button") ?? [])].find((b) => b.textContent === "Follow") as HTMLButtonElement | undefined;
it('reads LeaderboardTable disabled "false" as interactive and "true" as blocked', () => {
  harness.render(<LeaderboardTable rows={[row]} onFollow={() => {}} disabled={"false" as never} />);
  expect(followBtn()?.disabled).toBe(false);
  harness.render(<LeaderboardTable rows={[row]} onFollow={() => {}} disabled={" TRUE " as never} />);
  expect(followBtn()?.disabled).toBe(true);
  harness.render(<LeaderboardTable rows={[row]} onFollow={() => {}} />);
  expect(followBtn()?.disabled).toBe(false);
});
