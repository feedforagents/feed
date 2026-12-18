// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { SegmentedControl } from "../src/components/SegmentedControl.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a SegmentedControl with no options renders no empty group shell", () => {
  harness.render(<SegmentedControl options={[]} value="" onValueChange={() => {}} aria-label="View" />);
  expect(harness.container?.querySelector("[role='group']")).toBeNull();
  expect(harness.container?.textContent).toBe("");
});
