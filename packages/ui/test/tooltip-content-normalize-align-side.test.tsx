// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../src/components/Tooltip.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
function renderContent(align: unknown, side: unknown) {
  harness.render(
    <TooltipProvider>
      <Tooltip open>
        <TooltipTrigger>Hover</TooltipTrigger>
        <TooltipContent align={align as never} side={side as never}>Hint</TooltipContent>
      </Tooltip>
    </TooltipProvider>,
  );
  return document.body.querySelector("[data-radix-popper-content-wrapper] > *") ?? document.body.querySelector('[role="tooltip"]');
}
it("normalizes a miscased or padded align and side", () => {
  const content = renderContent(" START ", "Bottom");
  expect(content?.getAttribute("data-align")).toBe("start");
  expect(content?.getAttribute("data-side")).toBe("bottom");
});
it("falls back to center/top for unknown or missing values", () => {
  const bogus = renderContent("bogus", "bogus");
  expect(bogus?.getAttribute("data-align")).toBe("center");
  expect(bogus?.getAttribute("data-side")).toBe("top");
  const missing = renderContent(undefined, undefined);
  expect(missing?.getAttribute("data-align")).toBe("center");
  expect(missing?.getAttribute("data-side")).toBe("top");
});
