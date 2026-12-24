// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AlertDialog, AlertDialogDescription } from "../src/components/AlertDialog.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("an empty AlertDialogDescription renders no description paragraph", () => {
  harness.render(<AlertDialog><AlertDialogDescription>{null}</AlertDialogDescription></AlertDialog>);
  expect(harness.container?.querySelector("p")).toBeNull();
  harness.render(<AlertDialog><AlertDialogDescription>   </AlertDialogDescription></AlertDialog>);
  expect(harness.container?.querySelector("p")).toBeNull();
  harness.render(<AlertDialog><AlertDialogDescription>This cannot be undone</AlertDialogDescription></AlertDialog>);
  expect(harness.container?.textContent).toContain("This cannot be undone");
});
