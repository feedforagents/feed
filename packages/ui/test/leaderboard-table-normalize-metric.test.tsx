// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardTable } from "../src/components/LeaderboardTable.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a LeaderboardTable metric cased or padded as the metric it names", () => {
  harness.render(<LeaderboardTable rows={[]} metric={" WIN_RATE " as never} onMetricChange={() => {}} />);
  expect(harness.container?.innerHTML).toContain('aria-sort="descending"');
  expect(harness.container?.innerHTML).toContain("Win Rate");
});
