// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Textarea } from "../src/components/Textarea.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const el = () => harness.container?.querySelector("textarea") as HTMLTextAreaElement | null;
it('reads Textarea readOnly/required "false" as off and "true" as on', () => {
  harness.render(<Textarea aria-label="x" readOnly={"false" as never} required={"false" as never} />);
  expect(el()?.readOnly).toBe(false);
  expect(el()?.required).toBe(false);
  harness.render(<Textarea aria-label="x" readOnly={" TRUE " as never} required={" TRUE " as never} />);
  expect(el()?.readOnly).toBe(true);
  expect(el()?.required).toBe(true);
  harness.render(<Textarea aria-label="x" readOnly required />);
  expect(el()?.readOnly).toBe(true);
  expect(el()?.required).toBe(true);
  harness.render(<Textarea aria-label="x" />);
  expect(el()?.readOnly).toBe(false);
  expect(el()?.required).toBe(false);
});
