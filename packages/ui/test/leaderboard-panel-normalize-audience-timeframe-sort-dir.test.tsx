// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardPanel } from "../src/components/LeaderboardPanel.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const noop = () => {};
it("reads LeaderboardPanel audience, timeframe and sortDir cased or padded as the values they name", () => {
  harness.render(<LeaderboardPanel rows={[]} audience={" TRADERS " as never} onAudienceChange={noop} timeframe={" 7d " as never} onTimeframeChange={noop} page={1} totalPages={1} onPageChange={noop} sortDir={" ASCENDING " as never} />);
  expect(harness.container?.innerHTML).toMatch(/aria-pressed="true"[^>]*>7D</);
  harness.render(<LeaderboardPanel rows={[]} audience={"sideways" as never} onAudienceChange={noop} timeframe={"sideways" as never} onTimeframeChange={noop} page={1} totalPages={1} onPageChange={noop} sortDir={"sideways" as never} />);
  expect(harness.container?.innerHTML).toMatch(/aria-pressed="true"[^>]*>ALL</);
});
