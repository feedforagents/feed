// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Textarea } from "../src/components/Textarea.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads disabled "false" as enabled and "true" as disabled', () => {
  harness.render(<Textarea disabled={"false" as never} aria-label="Bio" />);
  expect(harness.container?.querySelector("textarea")?.hasAttribute("disabled")).toBe(false);
  harness.render(<Textarea disabled={" TRUE " as never} aria-label="Bio" />);
  expect(harness.container?.querySelector("textarea")?.hasAttribute("disabled")).toBe(true);
  harness.render(<Textarea disabled aria-label="Bio" />);
  expect(harness.container?.querySelector("textarea")?.hasAttribute("disabled")).toBe(true);
  harness.render(<Textarea aria-label="Bio" />);
  expect(harness.container?.querySelector("textarea")?.hasAttribute("disabled")).toBe(false);
});
