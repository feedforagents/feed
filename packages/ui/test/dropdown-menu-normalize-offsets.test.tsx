// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../src/components/DropdownMenu.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('renders with non-finite offsets and reads destructive "false" as off', () => {
  harness.render(
    <DropdownMenu open>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent sideOffset={Number.NaN} alignOffset={Number.POSITIVE_INFINITY}>
        <DropdownMenuItem destructive={"false" as never}>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  const item = document.body.querySelector("[role=menuitem]");
  expect(item?.textContent).toBe("Delete");
  expect(item?.getAttribute("class")).not.toContain("text-destructive");
});
it('reads destructive "true" as on with valid offsets', () => {
  harness.render(
    <DropdownMenu open>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent sideOffset={12} alignOffset={2}>
        <DropdownMenuItem destructive={" TRUE " as never}>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  expect(document.body.querySelector("[role=menuitem]")?.getAttribute("class")).toContain("text-destructive");
});
