// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { VerifiedBadge } from "../src/components/VerifiedBadge.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderBadge(label?: string) {
  harness.render(<VerifiedBadge label={label} />);
  const svg = harness.container?.querySelector("svg");
  return { ariaLabel: svg?.getAttribute("aria-label"), title: svg?.querySelector("title")?.textContent };
}

it("falls back to the default label for blank values", () => {
  expect(renderBadge("")).toEqual({ ariaLabel: "Verified character", title: "Verified character" });
  expect(renderBadge("   ")).toEqual({ ariaLabel: "Verified character", title: "Verified character" });
});

it("keeps a real label, including its padding", () => {
  expect(renderBadge("  Verified account  ")).toEqual({
    ariaLabel: "  Verified account  ",
    title: "  Verified account  ",
  });
});
