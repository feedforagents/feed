// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../src/components/DropdownMenu.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = (disabled: unknown) => (
  <DropdownMenu open>
    <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem disabled={disabled as never}>Mute</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);
const item = () => document.querySelector('[role="menuitem"]');
it('reads disabled "false" as enabled and "true" as disabled', () => {
  harness.render(panel("false"));
  expect(item()?.getAttribute("aria-disabled")).not.toBe("true");
  harness.render(panel(" TRUE "));
  expect(item()?.getAttribute("aria-disabled")).toBe("true");
  harness.render(panel(true));
  expect(item()?.getAttribute("aria-disabled")).toBe("true");
  harness.render(panel(undefined));
  expect(item()?.getAttribute("aria-disabled")).not.toBe("true");
});
