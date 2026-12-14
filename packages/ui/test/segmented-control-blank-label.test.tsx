// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { SegmentedControl } from "../src/components/SegmentedControl.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("falls back to the SegmentedControl option value for a blank label", () => {
  harness.render(
    <SegmentedControl
      aria-label="View"
      value="grid"
      onValueChange={() => {}}
      options={[{ value: "grid", label: "   " }, { value: "list", label: "  List  " }]}
    />,
  );
  const items = [...(harness.container?.querySelectorAll("button") ?? [])];
  expect(items.map((el) => el.textContent)).toEqual(["grid", "List"]);
});
