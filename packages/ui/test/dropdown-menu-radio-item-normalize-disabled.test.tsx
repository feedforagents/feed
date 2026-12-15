// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "../src/components/DropdownMenu.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = (disabled: unknown) => (
  <DropdownMenu open>
    <DropdownMenuTrigger>Range</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuRadioGroup value="day">
        <DropdownMenuRadioItem value="day" disabled={disabled as never}>Day</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
);
const item = () => document.querySelector('[role="menuitemradio"]');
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
