// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogTitle } from "../src/components/AlertDialog.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("does not claim a description an AlertDialog does not render", () => {
  harness.render(
    <AlertDialog open>
      <AlertDialogContent>
        <AlertDialogTitle>Delete this?</AlertDialogTitle>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>,
  );
  const dialog = document.body.querySelector('[role="alertdialog"]');
  expect(dialog?.getAttribute("aria-describedby")).toBeNull();
  expect(dialog?.getAttribute("aria-labelledby")).toBeTruthy();
});
it("keeps a caller-supplied aria-describedby", () => {
  harness.render(
    <AlertDialog open>
      <AlertDialogContent aria-describedby="alert-note">
        <AlertDialogTitle>Delete this?</AlertDialogTitle>
        <p id="alert-note">This cannot be undone.</p>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>,
  );
  expect(document.body.querySelector('[role="alertdialog"]')?.getAttribute("aria-describedby")).toBe("alert-note");
});
