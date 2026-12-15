// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { SegmentedControl } from "../src/components/SegmentedControl.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = (disabled: unknown) => (
  <SegmentedControl aria-label="Range" options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }]} value="day" onValueChange={() => {}} disabled={disabled as never} />
);
it('reads disabled "false" as enabled and "true" as disabled', () => {
  harness.render(panel("false"));
  expect([...harness.container?.querySelectorAll("button") ?? []].every((b) => !b.hasAttribute("disabled"))).toBe(true);
  harness.render(panel(" TRUE "));
  expect([...harness.container?.querySelectorAll("button") ?? []].every((b) => b.hasAttribute("disabled"))).toBe(true);
  harness.render(panel(true));
  expect([...harness.container?.querySelectorAll("button") ?? []].every((b) => b.hasAttribute("disabled"))).toBe(true);
  harness.render(panel(undefined));
  expect([...harness.container?.querySelectorAll("button") ?? []].every((b) => !b.hasAttribute("disabled"))).toBe(true);
});
