// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Popover, PopoverContent, PopoverTrigger } from "../src/components/Popover.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a non-finite PopoverContent sideOffset falls back to the default offset", () => {
  harness.render(
    <Popover open>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent sideOffset={Number.NaN}>Panel</PopoverContent>
    </Popover>,
  );
  const wrapper = document.body.querySelector("[data-radix-popper-content-wrapper]");
  expect(wrapper?.textContent).toContain("Panel");
  expect(wrapper?.getAttribute("style") ?? "").not.toContain("NaN");
  harness.render(
    <Popover open>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent sideOffset={12}>Panel</PopoverContent>
    </Popover>,
  );
  const control = document.body.querySelector("[data-radix-popper-content-wrapper]");
  expect(control?.textContent).toContain("Panel");
  expect(control?.getAttribute("style") ?? "").not.toContain("NaN");
});
