// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { VerifiedBadge } from "../src/components/VerifiedBadge.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
function renderBadge(size: unknown) {
  harness.render(<VerifiedBadge size={size as never} />);
  return harness.container?.querySelector("svg");
}
it("normalizes a miscased or padded size", () => {
  expect(renderBadge(" LG ")?.className.baseVal).toContain("size-6");
  expect(renderBadge("Sm")?.className.baseVal).toContain("size-4");
});
it("falls back to md for an unknown or missing size", () => {
  expect(renderBadge("bogus")?.className.baseVal).toContain("size-5");
  expect(renderBadge(undefined)?.className.baseVal).toContain("size-5");
  expect(renderBadge("md")?.className.baseVal).toContain("size-5");
});
