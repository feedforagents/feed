// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "../src/components/Dialog.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = (open: unknown) => (
  <Dialog open={open as never}>
    <DialogContent>
      <DialogTitle>Confirm</DialogTitle>
    </DialogContent>
  </Dialog>
);
it('reads open "false" as closed and "true" as open', () => {
  harness.render(panel("false"));
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  harness.render(panel(" TRUE "));
  expect(document.querySelector('[role="dialog"]')?.textContent).toContain("Confirm");
  harness.render(panel(true));
  expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  harness.render(panel(undefined));
  expect(document.querySelector('[role="dialog"]')).toBeNull();
});
