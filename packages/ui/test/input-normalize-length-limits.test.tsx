// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Input } from "../src/components/Input.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("an Input with non-finite or fractional length limits reads them as absent or whole", () => {
  harness.render(<Input aria-label="Name" maxLength={Number.NaN} minLength={-1} />);
  const input = harness.container?.querySelector("input");
  expect(input?.maxLength).toBe(-1);
  expect(input?.minLength).toBe(-1);
  harness.render(<Input aria-label="Name" maxLength={2.9} minLength={5} />);
  expect(harness.container?.querySelector("input")?.maxLength).toBe(2);
  expect(harness.container?.querySelector("input")?.minLength).toBe(2);
});
