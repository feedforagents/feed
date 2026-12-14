// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../src/components/Select.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
function renderContent(position: unknown) {
  harness.render(
    <Select open>
      <SelectTrigger><SelectValue placeholder="Pick" /></SelectTrigger>
      <SelectContent position={position as never}>
        <SelectItem value="a">Alpha</SelectItem>
      </SelectContent>
    </Select>,
  );
  return document.body.querySelector('[role="listbox"]');
}
it("normalizes a miscased or padded position", () => {
  expect(renderContent(" POPPER ")?.className).toContain("translate-y-1");
  expect(renderContent("Item-Aligned")?.className).not.toContain("translate-y-1");
});
it("falls back to popper for an unknown or missing position", () => {
  expect(renderContent("bogus")?.className).toContain("translate-y-1");
  expect(renderContent(undefined)?.className).toContain("translate-y-1");
});
