// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PositionRow } from "../src/components/PositionRow.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const position = { id: "p1", kind: "prediction" as const, marketLabel: "Q?", side: "YES" as const, quantityLabel: "10", entryLabel: "50", markLabel: "60", pnlPts: 5 };
const btn = () => harness.container?.querySelector("button") as HTMLButtonElement | null;
it('reads PositionRow disabled/loading "false" as closable and "true" as blocked', () => {
  harness.render(<PositionRow position={position} onClose={() => {}} disabled={"false" as never} loading={"false" as never} />);
  expect(btn()?.disabled).toBe(false);
  harness.render(<PositionRow position={position} onClose={() => {}} disabled={" TRUE " as never} />);
  expect(btn()?.disabled).toBe(true);
  harness.render(<PositionRow position={position} onClose={() => {}} loading={" TRUE " as never} />);
  expect(btn()?.disabled).toBe(true);
  harness.render(<PositionRow position={position} onClose={() => {}} />);
  expect(btn()?.disabled).toBe(false);
});
