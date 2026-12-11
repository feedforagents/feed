// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Progress } from "../src/components/Progress.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function indicatorTransform(node: React.ReactElement): string {
  harness.render(node);
  const indicator = harness.container?.querySelector("[data-state] > div, [role='progressbar'] > div");
  return (indicator as HTMLElement | null)?.style.transform ?? "";
}

it("a zero-max progress bar is empty at zero and full above it, never NaN-scaled", () => {
  expect(indicatorTransform(<Progress value={0} max={0} aria-label="Shipped" />)).toBe("scaleX(0)");
  expect(indicatorTransform(<Progress value={5} max={0} aria-label="Shipped" />)).toBe("scaleX(1)");
});

it("a NaN progress value is indeterminate, like an unknown one", () => {
  harness.render(<Progress value={Number.NaN} aria-label="Shipped" />);
  const bar = harness.container?.querySelector("[role='progressbar']");
  expect(bar?.getAttribute("aria-valuenow")).toBeNull();
  expect(indicatorTransform(<Progress value={50} max={100} aria-label="Shipped" />)).toBe("scaleX(0.5)");
});
