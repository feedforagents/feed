// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Popover, PopoverContent, PopoverTrigger } from "../src/components/Popover.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("renders an open popover with non-finite offsets", () => {
  harness.render(
    <Popover open>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent sideOffset={Number.NaN} alignOffset={Number.POSITIVE_INFINITY}>Panel</PopoverContent>
    </Popover>,
  );
  expect(document.body.textContent).toContain("Panel");
});
it("renders an open popover with valid offsets", () => {
  harness.render(
    <Popover open>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent sideOffset={12} alignOffset={2}>Panel</PopoverContent>
    </Popover>,
  );
  expect(document.body.textContent).toContain("Panel");
});
