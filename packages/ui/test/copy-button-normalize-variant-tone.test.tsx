// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CopyButton } from "../src/components/CopyButton.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
function renderCopy(variant: unknown, tone: unknown) {
  harness.render(<CopyButton text="x" variant={variant as never} tone={tone as never} />);
  return harness.container?.querySelector("button");
}
it("normalizes a miscased or padded variant and tone", () => {
  const labeled = renderCopy(" LABELED ", "quiet");
  expect(labeled?.textContent).toContain("Copy");
  expect(labeled?.getAttribute("aria-label")).toBeNull();
  const primary = renderCopy("icon", " Primary ");
  expect(primary?.className).toContain("bg-feed-brand");
});
it("falls back to icon and quiet for unknown values", () => {
  const button = renderCopy("bogus", "bogus");
  expect(button?.getAttribute("aria-label")).toBe("Copy");
  expect(button?.textContent).not.toContain("Copy");
});
