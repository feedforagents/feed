// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../src/components/Select.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = (disabled: unknown) => (
  <Select open>
    <SelectTrigger aria-label="Kind"><SelectValue placeholder="Pick" /></SelectTrigger>
    <SelectContent><SelectItem value="perp" disabled={disabled as never}>Perp</SelectItem></SelectContent>
  </Select>
);
it('reads disabled "false" as enabled and "true" as disabled', () => {
  harness.render(panel("false"));
  expect(document.querySelector('[role="option"]')?.hasAttribute("data-disabled")).toBe(false);
  harness.render(panel(" TRUE "));
  expect(document.querySelector('[role="option"]')?.hasAttribute("data-disabled")).toBe(true);
  harness.render(panel(true));
  expect(document.querySelector('[role="option"]')?.hasAttribute("data-disabled")).toBe(true);
  harness.render(panel(undefined));
  expect(document.querySelector('[role="option"]')?.hasAttribute("data-disabled")).toBe(false);
});
