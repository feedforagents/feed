// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Input } from "../src/components/Input.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads disabled "false" as enabled and "true" as disabled', () => {
  harness.render(<Input disabled={"false" as never} aria-label="Name" />);
  expect(harness.container?.querySelector("input")?.hasAttribute("disabled")).toBe(false);
  harness.render(<Input disabled={" TRUE " as never} aria-label="Name" />);
  expect(harness.container?.querySelector("input")?.hasAttribute("disabled")).toBe(true);
  harness.render(<Input disabled aria-label="Name" />);
  expect(harness.container?.querySelector("input")?.hasAttribute("disabled")).toBe(true);
  harness.render(<Input aria-label="Name" />);
  expect(harness.container?.querySelector("input")?.hasAttribute("disabled")).toBe(false);
});
