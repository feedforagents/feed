// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardPanel } from "../src/components/LeaderboardPanel.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a blank LeaderboardPanel error shows no alert and keeps the table", () => {
  harness.render(
    <LeaderboardPanel
      rows={[]}
      audience="all"
      onAudienceChange={() => {}}
      timeframe="7D"
      onTimeframeChange={() => {}}
      page={1}
      totalPages={1}
      onPageChange={() => {}}
      error="  "
    />,
  );
  expect(harness.container?.querySelector('[role="alert"]')).toBeNull();
  expect(harness.container?.textContent).toContain("Leaderboard");
});
