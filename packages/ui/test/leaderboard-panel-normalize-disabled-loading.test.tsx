// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardPanel } from "../src/components/LeaderboardPanel.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const view = (extra: Record<string, unknown>) => (
  <LeaderboardPanel rows={[]} audience="all" onAudienceChange={() => {}} timeframe="ALL" onTimeframeChange={() => {}} page={1} totalPages={1} onPageChange={() => {}} {...extra} />
);
const tfBtn = () => [...(harness.container?.querySelectorAll("button") ?? [])].find((b) => b.textContent === "24H") as HTMLButtonElement | undefined;
it('reads LeaderboardPanel disabled/loading "false" as interactive and "true" as blocked', () => {
  harness.render(view({ disabled: "false", loading: "false" }));
  expect(tfBtn()?.disabled).toBe(false);
  harness.render(view({ disabled: " TRUE " }));
  expect(tfBtn()?.disabled).toBe(true);
  harness.render(view({ loading: " TRUE " }));
  expect(tfBtn()?.disabled).toBe(true);
  harness.render(view({}));
  expect(tfBtn()?.disabled).toBe(false);
});
