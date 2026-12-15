// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Input } from "../src/components/Input.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads invalid "false" as valid and "true" as invalid', () => {
  harness.render(<Input aria-label="Name" invalid={"false" as never} />);
  expect(harness.container?.querySelector("input")?.getAttribute("aria-invalid")).toBeNull();
  harness.render(<Input aria-label="Name" invalid={" TRUE " as never} />);
  expect(harness.container?.querySelector("input")?.getAttribute("aria-invalid")).toBe("true");
  harness.render(<Input aria-label="Name" invalid />);
  expect(harness.container?.querySelector("input")?.getAttribute("aria-invalid")).toBe("true");
  harness.render(<Input aria-label="Name" />);
  expect(harness.container?.querySelector("input")?.getAttribute("aria-invalid")).toBeNull();
});
