// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../src/components/Select.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = (open: unknown) => (
  <Select open={open as never}>
    <SelectTrigger aria-label="Kind">
      <SelectValue placeholder="Pick" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="perp">Perp</SelectItem>
    </SelectContent>
  </Select>
);
it('reads open "false" as closed and "true" as open', () => {
  harness.render(panel("false"));
  expect(document.querySelector('[role="listbox"]')).toBeNull();
  harness.render(panel(" TRUE "));
  expect(document.querySelector('[role="listbox"]')?.textContent).toContain("Perp");
  harness.render(panel(true));
  expect(document.querySelector('[role="listbox"]')).not.toBeNull();
  harness.render(panel(undefined));
  expect(document.querySelector('[role="listbox"]')).toBeNull();
});
