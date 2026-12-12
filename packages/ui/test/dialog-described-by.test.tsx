// @vitest-environment happy-dom
import { expect, test } from "vitest";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../src/components/Dialog.tsx";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "../src/components/Sheet.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

test("a dialog announces its description, not only its title", () => {
  harness.render(
    <Dialog open>
      <DialogContent>
        <DialogTitle>Delete the order?</DialogTitle>
        <DialogDescription>This action cannot be undone.</DialogDescription>
      </DialogContent>
    </Dialog>,
  );
  const dialog = document.querySelector("[role='dialog']");
  const description = [...document.querySelectorAll("p")].find(
    (node) => node.textContent === "This action cannot be undone.",
  );
  expect(description?.id).toBeTruthy();
  expect(dialog?.getAttribute("aria-describedby")).toBe(description?.id);
});

test("a sheet announces its description, not only its title", () => {
  harness.render(
    <Sheet open>
      <SheetContent>
        <SheetTitle>Account</SheetTitle>
        <SheetDescription>Profile and quick navigation.</SheetDescription>
      </SheetContent>
    </Sheet>,
  );
  const sheet = document.querySelector("[role='dialog']");
  const description = [...document.querySelectorAll("p")].find(
    (node) => node.textContent === "Profile and quick navigation.",
  );
  expect(description?.id).toBeTruthy();
  expect(sheet?.getAttribute("aria-describedby")).toBe(description?.id);
});
