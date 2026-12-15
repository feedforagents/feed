// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Switch } from "../src/components/Switch.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
function renderChecked(checked: unknown) {
  harness.render(<Switch aria-label="Wi-Fi" checked={checked as never} />);
  return harness.container?.querySelector('[role="switch"]');
}
it("reads an unknown Switch checked value as unchecked", () => {
  const sw = renderChecked("yes");
  expect(sw?.getAttribute("aria-checked")).toBe("false");
  expect(sw?.getAttribute("data-state")).toBe("unchecked");
});
it("keeps a valid checked Switch", () => {
  expect(renderChecked(true)?.getAttribute("aria-checked")).toBe("true");
  expect(renderChecked(false)?.getAttribute("aria-checked")).toBe("false");
});
