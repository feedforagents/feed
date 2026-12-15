// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "../src/components/DropdownMenu.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = (checked: unknown, disabled: unknown) => (
  <DropdownMenu open>
    <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuCheckboxItem checked={checked as never} disabled={disabled as never}>Perps</DropdownMenuCheckboxItem>
    </DropdownMenuContent>
  </DropdownMenu>
);
const item = () => document.querySelector('[role="menuitemcheckbox"]');
it('reads checked "false" as unchecked, "true" as checked, and keeps "indeterminate"', () => {
  harness.render(panel("false", "false"));
  expect(item()?.getAttribute("aria-checked")).toBe("false");
  expect(item()?.getAttribute("aria-disabled")).not.toBe("true");
  harness.render(panel(" TRUE ", " TRUE "));
  expect(item()?.getAttribute("aria-checked")).toBe("true");
  expect(item()?.getAttribute("aria-disabled")).toBe("true");
  harness.render(panel("indeterminate", undefined));
  expect(item()?.getAttribute("aria-checked")).toBe("mixed");
  harness.render(panel(true, true));
  expect(item()?.getAttribute("aria-checked")).toBe("true");
});
