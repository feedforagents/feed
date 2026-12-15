// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Switch } from "../src/components/Switch.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads loading "false" as idle and "true" as busy', () => {
  harness.render(<Switch aria-label="Alerts" loading={"false" as never} />);
  const idle = harness.container?.querySelector('[role="switch"]');
  expect(idle?.getAttribute("aria-busy")).toBeNull();
  expect(idle?.getAttribute("aria-disabled")).toBeNull();
  harness.render(<Switch aria-label="Alerts" loading={" TRUE " as never} />);
  expect(harness.container?.querySelector('[role="switch"]')?.getAttribute("aria-busy")).toBe("true");
  harness.render(<Switch aria-label="Alerts" loading />);
  expect(harness.container?.querySelector('[role="switch"]')?.getAttribute("aria-busy")).toBe("true");
  harness.render(<Switch aria-label="Alerts" />);
  expect(harness.container?.querySelector('[role="switch"]')?.getAttribute("aria-busy")).toBeNull();
});
