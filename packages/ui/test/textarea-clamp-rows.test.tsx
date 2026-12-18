// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Textarea } from "../src/components/Textarea.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("Textarea rows clamp to a whole number of at least one", () => {
  harness.render(<Textarea aria-label="Notes" rows={0} />);
  expect(harness.container?.querySelector("textarea")?.getAttribute("rows")).toBe("1");
  harness.render(<Textarea aria-label="Notes" rows={2.7} />);
  expect(harness.container?.querySelector("textarea")?.getAttribute("rows")).toBe("2");
});
