// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../src/components/DropdownMenu.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = (open: unknown) => (
  <DropdownMenu open={open as never}>
    <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
    <DropdownMenuContent><DropdownMenuItem>Perp</DropdownMenuItem></DropdownMenuContent>
  </DropdownMenu>
);
it('reads open "false" as closed and "true" as open', () => {
  harness.render(panel("false"));
  expect(document.querySelector('[role="menu"]')).toBeNull();
  harness.render(panel(" TRUE "));
  expect(document.querySelector('[role="menu"]')?.textContent).toContain("Perp");
  harness.render(panel(true));
  expect(document.querySelector('[role="menu"]')).not.toBeNull();
  harness.render(panel(undefined));
  expect(document.querySelector('[role="menu"]')).toBeNull();
});
