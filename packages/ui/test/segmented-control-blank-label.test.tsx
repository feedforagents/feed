// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { SegmentedControl } from "../src/components/SegmentedControl.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderLabels() {
  harness.render(
    <SegmentedControl
      aria-label="Range"
      value="day"
      onValueChange={() => {}}
      options={[
        { value: "day", label: "   " },
        { value: "week", label: "" },
        { value: "month", label: "  Month  " },
      ]}
    />,
  );
  return [...(harness.container?.querySelectorAll("button") ?? [])].map((button) => button.textContent);
}

it("falls back to the segment value for blank labels", () => {
  expect(renderLabels()).toEqual(["day", "week", "  Month  "]);
});
