// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "../src/components/Dialog.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
function renderClose(closeLabel: unknown) {
  harness.render(
    <Dialog open>
      <DialogContent closeLabel={closeLabel as never}>
        <DialogTitle>Title</DialogTitle>
      </DialogContent>
    </Dialog>,
  );
  return document.body.querySelector('[role="dialog"] button');
}
it("falls back to Close for a blank closeLabel", () => {
  expect(renderClose("   ")?.getAttribute("aria-label")).toBe("Close");
  expect(renderClose("")?.getAttribute("aria-label")).toBe("Close");
});
it("trims a padded closeLabel and keeps the default", () => {
  expect(renderClose(" Dismiss ")?.getAttribute("aria-label")).toBe("Dismiss");
  expect(renderClose(undefined)?.getAttribute("aria-label")).toBe("Close");
});
