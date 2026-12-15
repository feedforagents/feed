// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Textarea } from "../src/components/Textarea.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads invalid "false" as valid and "true" as invalid', () => {
  harness.render(<Textarea aria-label="Note" invalid={"false" as never} />);
  expect(harness.container?.querySelector("textarea")?.getAttribute("aria-invalid")).toBeNull();
  harness.render(<Textarea aria-label="Note" invalid={" TRUE " as never} />);
  expect(harness.container?.querySelector("textarea")?.getAttribute("aria-invalid")).toBe("true");
  harness.render(<Textarea aria-label="Note" invalid />);
  expect(harness.container?.querySelector("textarea")?.getAttribute("aria-invalid")).toBe("true");
  harness.render(<Textarea aria-label="Note" />);
  expect(harness.container?.querySelector("textarea")?.getAttribute("aria-invalid")).toBeNull();
});
