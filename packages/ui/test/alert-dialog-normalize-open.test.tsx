// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AlertDialog, AlertDialogContent, AlertDialogTitle } from "../src/components/AlertDialog.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const panel = (open: unknown) => (
  <AlertDialog open={open as never}>
    <AlertDialogContent>
      <AlertDialogTitle>Delete?</AlertDialogTitle>
    </AlertDialogContent>
  </AlertDialog>
);
it('reads open "false" as closed and "true" as open', () => {
  harness.render(panel("false"));
  expect(document.querySelector('[role="alertdialog"]')).toBeNull();
  harness.render(panel(" TRUE "));
  expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain("Delete?");
  harness.render(panel(true));
  expect(document.querySelector('[role="alertdialog"]')).not.toBeNull();
  harness.render(panel(undefined));
  expect(document.querySelector('[role="alertdialog"]')).toBeNull();
});
