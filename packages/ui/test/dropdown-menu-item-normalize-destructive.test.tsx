// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../src/components/DropdownMenu.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads DropdownMenuItem destructive "false" as a normal item and " TRUE " as destructive', () => {
  harness.render(<DropdownMenu open><DropdownMenuTrigger>open</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem destructive={"false" as never}>Keep</DropdownMenuItem></DropdownMenuContent></DropdownMenu>);
  expect(document.body.innerHTML).toContain("Keep");
  expect(document.body.innerHTML).not.toContain("text-destructive");
  harness.render(<DropdownMenu open><DropdownMenuTrigger>open</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem destructive={" TRUE " as never}>Delete</DropdownMenuItem></DropdownMenuContent></DropdownMenu>);
  expect(document.body.innerHTML).toContain("text-destructive");
});
