// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../src/components/Tooltip.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("renders an open tooltip with non-finite timing and offsets", () => {
  harness.render(
    <TooltipProvider delayDuration={Number.NaN} skipDelayDuration={Number.POSITIVE_INFINITY}>
      <Tooltip open>
        <TooltipTrigger>Trigger</TooltipTrigger>
        <TooltipContent sideOffset={Number.NaN} alignOffset={Number.POSITIVE_INFINITY}>Hint</TooltipContent>
      </Tooltip>
    </TooltipProvider>,
  );
  expect(document.body.textContent).toContain("Hint");
});
it("renders an open tooltip with valid timing and offsets", () => {
  harness.render(
    <TooltipProvider delayDuration={100} skipDelayDuration={50}>
      <Tooltip open>
        <TooltipTrigger>Trigger</TooltipTrigger>
        <TooltipContent sideOffset={12} alignOffset={2}>Hint</TooltipContent>
      </Tooltip>
    </TooltipProvider>,
  );
  expect(document.body.textContent).toContain("Hint");
});
