// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Sheet, SheetContent, SheetTitle } from "../src/components/Sheet.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = (open: unknown) => (
  <Sheet open={open as never}>
    <SheetContent>
      <SheetTitle>Menu</SheetTitle>
    </SheetContent>
  </Sheet>
);
it('reads open "false" as closed and "true" as open', () => {
  harness.render(panel("false"));
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  harness.render(panel(" TRUE "));
  expect(document.querySelector('[role="dialog"]')?.textContent).toContain("Menu");
  harness.render(panel(true));
  expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  harness.render(panel(undefined));
  expect(document.querySelector('[role="dialog"]')).toBeNull();
});
