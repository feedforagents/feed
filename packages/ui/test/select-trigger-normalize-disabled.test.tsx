// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Select, SelectTrigger, SelectValue } from "../src/components/Select.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const trigger = () => harness.container?.querySelector("button") as HTMLButtonElement | null;
it('reads SelectTrigger disabled "false" as enabled and "true" as disabled', () => {
  harness.render(<Select><SelectTrigger disabled={"false" as never}><SelectValue placeholder="Pick" /></SelectTrigger></Select>);
  expect(trigger()?.disabled).toBe(false);
  harness.render(<Select><SelectTrigger disabled={" TRUE " as never}><SelectValue placeholder="Pick" /></SelectTrigger></Select>);
  expect(trigger()?.disabled).toBe(true);
  harness.render(<Select><SelectTrigger disabled><SelectValue placeholder="Pick" /></SelectTrigger></Select>);
  expect(trigger()?.disabled).toBe(true);
  harness.render(<Select><SelectTrigger><SelectValue placeholder="Pick" /></SelectTrigger></Select>);
  expect(trigger()?.disabled).toBe(false);
});
