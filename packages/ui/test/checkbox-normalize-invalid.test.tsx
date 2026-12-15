// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Checkbox } from "../src/components/Checkbox.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads invalid "false" as valid and "true" as invalid', () => {
  harness.render(<Checkbox aria-label="Agree" invalid={"false" as never} />);
  expect(harness.container?.querySelector('[role="checkbox"]')?.getAttribute("aria-invalid")).toBeNull();
  harness.render(<Checkbox aria-label="Agree" invalid={" TRUE " as never} />);
  expect(harness.container?.querySelector('[role="checkbox"]')?.getAttribute("aria-invalid")).toBe("true");
  harness.render(<Checkbox aria-label="Agree" invalid />);
  expect(harness.container?.querySelector('[role="checkbox"]')?.getAttribute("aria-invalid")).toBe("true");
  harness.render(<Checkbox aria-label="Agree" />);
  expect(harness.container?.querySelector('[role="checkbox"]')?.getAttribute("aria-invalid")).toBeNull();
});
