// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../src/components/Tooltip.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = (open: unknown) => (
  <TooltipProvider>
    <Tooltip open={open as never}>
      <TooltipTrigger>Hover</TooltipTrigger>
      <TooltipContent>Hint text</TooltipContent>
    </Tooltip>
  </TooltipProvider>
);
it('reads open "false" as closed and "true" as open', () => {
  harness.render(panel("false"));
  expect(document.querySelector('[role="tooltip"]')).toBeNull();
  harness.render(panel(" TRUE "));
  expect(document.querySelector('[role="tooltip"]')?.textContent).toContain("Hint text");
  harness.render(panel(true));
  expect(document.querySelector('[role="tooltip"]')).not.toBeNull();
  harness.render(panel(undefined));
  expect(document.querySelector('[role="tooltip"]')).toBeNull();
});
