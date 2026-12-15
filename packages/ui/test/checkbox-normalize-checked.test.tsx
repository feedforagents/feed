// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Checkbox } from "../src/components/Checkbox.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
function renderChecked(checked: unknown) {
  harness.render(<Checkbox aria-label="Agree" checked={checked as never} />);
  return harness.container?.querySelector('[role="checkbox"]');
}
it("normalizes a miscased or padded indeterminate Checkbox", () => {
  const box = renderChecked(" INDETERMINATE ");
  expect(box?.getAttribute("aria-checked")).toBe("mixed");
  expect(box?.getAttribute("data-state")).toBe("indeterminate");
});
it("reads an unknown Checkbox checked value as unchecked", () => {
  const box = renderChecked("yes");
  expect(box?.getAttribute("aria-checked")).toBe("false");
  expect(box?.getAttribute("data-state")).toBe("unchecked");
});
it("keeps a valid checked Checkbox", () => {
  expect(renderChecked(true)?.getAttribute("aria-checked")).toBe("true");
});
