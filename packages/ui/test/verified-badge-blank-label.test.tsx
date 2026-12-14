// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { VerifiedBadge } from "../src/components/VerifiedBadge.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("falls back to the default VerifiedBadge label for a blank one", () => {
  harness.render(<VerifiedBadge label="   " />);
  const svg = harness.container?.querySelector("svg");
  expect(svg?.getAttribute("aria-label")).toBe("Verified character");
  expect(svg?.querySelector("title")?.textContent).toBe("Verified character");
});
it("trims and keeps a real VerifiedBadge label", () => {
  harness.render(<VerifiedBadge label="  Verified agent  " />);
  expect(harness.container?.querySelector("svg")?.getAttribute("aria-label")).toBe("Verified agent");
});
