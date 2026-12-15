// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Spinner } from "../src/components/Spinner.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
function renderSpinner(size: unknown, label: unknown) {
  harness.render(<Spinner size={size as never} label={label as never} />);
  return harness.container?.querySelector('[role="status"]');
}
it("normalizes Spinner size and falls back to md and Loading", () => {
  const padded = renderSpinner(" LG ", "  ");
  expect(padded?.getAttribute("class")).toContain("size-8");
  expect(padded?.getAttribute("aria-label")).toBe("Loading");
  const unknown = renderSpinner("xl", " Saving ");
  expect(unknown?.getAttribute("class")).toContain("size-6");
  expect(unknown?.getAttribute("aria-label")).toBe("Saving");
});
it("keeps a valid Spinner size and label", () => {
  const sm = renderSpinner("sm", "Loading posts");
  expect(sm?.getAttribute("class")).toContain("size-4");
  expect(sm?.getAttribute("aria-label")).toBe("Loading posts");
});
