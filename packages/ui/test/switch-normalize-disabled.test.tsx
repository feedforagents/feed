// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Switch } from "../src/components/Switch.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads disabled "false" as enabled and "true" as disabled', () => {
  harness.render(<Switch disabled={"false" as never} aria-label="Alerts" />);
  let el = harness.container?.querySelector('[role="switch"]');
  expect(el?.hasAttribute("disabled")).toBe(false);
  expect(el?.getAttribute("aria-disabled")).toBeNull();
  harness.render(<Switch disabled={" TRUE " as never} aria-label="Alerts" />);
  el = harness.container?.querySelector('[role="switch"]');
  expect(el?.getAttribute("aria-disabled")).toBe("true");
  harness.render(<Switch disabled aria-label="Alerts" />);
  expect(harness.container?.querySelector('[role="switch"]')?.getAttribute("aria-disabled")).toBe("true");
  harness.render(<Switch aria-label="Alerts" />);
  expect(harness.container?.querySelector('[role="switch"]')?.getAttribute("aria-disabled")).toBeNull();
});
