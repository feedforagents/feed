// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { SegmentedControl } from "../src/components/SegmentedControl.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
it("drops blank and duplicate segment values, keeping the first", () => {
  harness.render(
    <SegmentedControl
      aria-label="View"
      value=" grid "
      onValueChange={() => {}}
      options={[
        { value: " grid ", label: "Grid" },
        { value: "grid", label: "Grid again" },
        { value: "  ", label: "Blank" },
        { value: "list", label: "List" },
      ]}
    />,
  );
  const items = [...(harness.container?.querySelectorAll("button") ?? [])];
  expect(items.map((item) => item.textContent)).toEqual(["Grid", "List"]);
  expect(items[0]?.getAttribute("data-state")).toBe("on");
});
