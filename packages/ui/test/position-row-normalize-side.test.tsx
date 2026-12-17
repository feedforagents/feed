// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PositionRow } from "../src/components/PositionRow.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const base = { id: "p1", kind: "prediction" as const, marketLabel: "Will it?", quantityLabel: "10", entryLabel: "50c", markLabel: "60c", pnlPts: 5 };
it('reads PositionRow side " yes " and "long" as bullish and " NO " as bearish', () => {
  harness.render(<PositionRow position={{ ...base, side: " yes " as never }} />);
  expect(harness.container?.innerHTML).toContain(">YES<");
  expect(harness.container?.innerHTML).toContain("bg-ok/15");
  harness.render(<PositionRow position={{ ...base, side: "long" as never }} />);
  expect(harness.container?.innerHTML).toContain(">Long<");
  expect(harness.container?.innerHTML).toContain("bg-ok/15");
  harness.render(<PositionRow position={{ ...base, side: " NO " as never }} />);
  expect(harness.container?.innerHTML).toContain(">NO<");
  expect(harness.container?.innerHTML).toContain("bg-destructive/15");
});
