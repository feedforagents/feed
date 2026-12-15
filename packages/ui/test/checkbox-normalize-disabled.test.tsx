// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Checkbox } from "../src/components/Checkbox.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads disabled "false" as enabled and "true" as disabled', () => {
  harness.render(<Checkbox disabled={"false" as never} aria-label="Agree" />);
  let el = harness.container?.querySelector('[role="checkbox"]');
  expect(el?.hasAttribute("disabled")).toBe(false);
  harness.render(<Checkbox disabled={" TRUE " as never} aria-label="Agree" />);
  el = harness.container?.querySelector('[role="checkbox"]');
  expect(el?.hasAttribute("disabled")).toBe(true);
  harness.render(<Checkbox disabled aria-label="Agree" />);
  expect(harness.container?.querySelector('[role="checkbox"]')?.hasAttribute("disabled")).toBe(true);
  harness.render(<Checkbox aria-label="Agree" />);
  expect(harness.container?.querySelector('[role="checkbox"]')?.hasAttribute("disabled")).toBe(false);
});
