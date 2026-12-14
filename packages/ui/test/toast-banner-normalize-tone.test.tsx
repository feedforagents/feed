// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ToastBanner } from "../src/components/ToastBanner.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
function renderTone(tone: unknown) {
  harness.render(<ToastBanner message="Saved" tone={tone as never} />);
  return harness.container?.firstElementChild;
}
it("normalizes a miscased or padded tone", () => {
  const el = renderTone(" WARN ");
  expect(el?.getAttribute("role")).toBe("status");
  expect(el?.className).toContain("border-warn/30");
  expect(renderTone("Destructive")?.getAttribute("role")).toBe("alert");
});
it("falls back to default for an unknown or missing tone", () => {
  expect(renderTone("bogus")?.className).toContain("border-border");
  expect(renderTone(undefined)?.className).toContain("border-border");
});
