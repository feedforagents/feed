// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Input } from "../src/components/Input.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const el = () => harness.container?.querySelector("input") as HTMLInputElement | null;
it('reads Input readOnly/required "false" as off and "true" as on', () => {
  harness.render(<Input aria-label="x" readOnly={"false" as never} required={"false" as never} />);
  expect(el()?.readOnly).toBe(false);
  expect(el()?.required).toBe(false);
  harness.render(<Input aria-label="x" readOnly={" TRUE " as never} required={" TRUE " as never} />);
  expect(el()?.readOnly).toBe(true);
  expect(el()?.required).toBe(true);
  harness.render(<Input aria-label="x" readOnly required />);
  expect(el()?.readOnly).toBe(true);
  expect(el()?.required).toBe(true);
  harness.render(<Input aria-label="x" />);
  expect(el()?.readOnly).toBe(false);
  expect(el()?.required).toBe(false);
});
