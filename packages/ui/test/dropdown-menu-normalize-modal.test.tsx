// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../src/components/DropdownMenu.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const view = (modal: unknown) => (
  <DropdownMenu modal={modal as never} open>
    <DropdownMenuTrigger>Open</DropdownMenuTrigger>
    <DropdownMenuContent><DropdownMenuItem>Item</DropdownMenuItem></DropdownMenuContent>
  </DropdownMenu>
);
it('reads DropdownMenu modal "false" as non-modal and "true" as modal', () => {
  harness.render(view("false"));
  expect(document.body.style.pointerEvents).not.toBe("none");
  harness.render(view(" TRUE "));
  expect(document.body.style.pointerEvents).toBe("none");
  harness.render(view(true));
  expect(document.body.style.pointerEvents).toBe("none");
  harness.render(view(undefined));
  expect(document.body.style.pointerEvents).not.toBe("none");
});
