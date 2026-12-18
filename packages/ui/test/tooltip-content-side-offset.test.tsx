// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../src/components/Tooltip.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a non-finite TooltipContent sideOffset falls back to the default offset", () => {
  harness.render(
    <TooltipProvider>
      <Tooltip open>
        <TooltipTrigger>Hover</TooltipTrigger>
        <TooltipContent sideOffset={Number.POSITIVE_INFINITY}>Tip</TooltipContent>
      </Tooltip>
    </TooltipProvider>,
  );
  const wrapper = document.body.querySelector("[data-radix-popper-content-wrapper]");
  expect(wrapper?.textContent).toContain("Tip");
  expect(wrapper?.getAttribute("style") ?? "").not.toContain("Infinity");
  harness.render(
    <TooltipProvider>
      <Tooltip open>
        <TooltipTrigger>Hover</TooltipTrigger>
        <TooltipContent sideOffset={12}>Tip</TooltipContent>
      </Tooltip>
    </TooltipProvider>,
  );
  const control = document.body.querySelector("[data-radix-popper-content-wrapper]");
  expect(control?.textContent).toContain("Tip");
  expect(control?.getAttribute("style") ?? "").not.toContain("Infinity");
});
