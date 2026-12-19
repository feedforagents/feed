// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { SegmentedControl } from "../src/components/SegmentedControl.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("SegmentedControl shows each option value once and drops blank options", () => {
  harness.render(
    <SegmentedControl
      aria-label="Range"
      value="day"
      onValueChange={() => {}}
      options={[
        { value: "day", label: "Day" },
        { value: " day ", label: "Day again" },
        { value: "week", label: "  " },
        { value: " ", label: "Blank" },
        { value: "month", label: "Month" },
      ]}
    />,
  );
  const buttons = harness.container?.querySelectorAll("button") ?? [];
  expect(buttons.length).toBe(2);
  expect(harness.container?.textContent).toContain("Month");
  expect(harness.container?.textContent).not.toContain("Day again");
});
