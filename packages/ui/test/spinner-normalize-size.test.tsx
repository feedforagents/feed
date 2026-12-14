// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Spinner } from "../src/components/Spinner.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderSpinner(size: unknown) {
  harness.render(<Spinner size={size as never} />);
  return harness.container?.querySelector("svg");
}

it("normalizes a miscased or padded size", () => {
  expect(renderSpinner(" LG ")?.className.baseVal).toContain("size-8");
  expect(renderSpinner("Sm")?.className.baseVal).toContain("size-4");
});

it("falls back to md for an unknown or missing size", () => {
  expect(renderSpinner("bogus")?.className.baseVal).toContain("size-6");
  expect(renderSpinner(undefined)?.className.baseVal).toContain("size-6");
  expect(renderSpinner("md")?.className.baseVal).toContain("size-6");
});
