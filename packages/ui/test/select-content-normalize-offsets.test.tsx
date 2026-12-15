// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../src/components/Select.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
function renderContent(sideOffset: number, alignOffset: number) {
  harness.render(
    <Select open>
      <SelectTrigger><SelectValue placeholder="Pick" /></SelectTrigger>
      <SelectContent sideOffset={sideOffset} alignOffset={alignOffset}>
        <SelectItem value="a">Alpha</SelectItem>
      </SelectContent>
    </Select>,
  );
  return document.body.querySelector('[role="listbox"]');
}
it("renders an open select with non-finite offsets", () => {
  expect(renderContent(Number.NaN, Number.POSITIVE_INFINITY)?.textContent).toContain("Alpha");
});
it("renders an open select with valid offsets", () => {
  expect(renderContent(8, 2)?.textContent).toContain("Alpha");
});
