// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { DropdownMenu, DropdownMenuLabel } from "../src/components/DropdownMenu.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("an empty DropdownMenuLabel renders no label row", () => {
  harness.render(<DropdownMenu><DropdownMenuLabel>{null}</DropdownMenuLabel></DropdownMenu>);
  expect(harness.container?.querySelector("div")).toBeNull();
  harness.render(<DropdownMenu><DropdownMenuLabel>   </DropdownMenuLabel></DropdownMenu>);
  expect(harness.container?.querySelector("div")).toBeNull();
  harness.render(<DropdownMenu><DropdownMenuLabel>Account</DropdownMenuLabel></DropdownMenu>);
  expect(harness.container?.textContent).toContain("Account");
});
