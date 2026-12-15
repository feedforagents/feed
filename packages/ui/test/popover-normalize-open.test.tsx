// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Popover, PopoverContent, PopoverTrigger } from "../src/components/Popover.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = (open: unknown) => (
  <Popover open={open as never}>
    <PopoverTrigger>Menu</PopoverTrigger>
    <PopoverContent>Details</PopoverContent>
  </Popover>
);
it('reads open "false" as closed and "true" as open', () => {
  harness.render(panel("false"));
  expect(document.body.textContent).not.toContain("Details");
  harness.render(panel(" TRUE "));
  expect(document.body.textContent).toContain("Details");
  harness.render(panel(true));
  expect(document.body.textContent).toContain("Details");
  harness.render(panel(undefined));
  expect(document.body.textContent).not.toContain("Details");
});
