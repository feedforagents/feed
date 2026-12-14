// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Sheet, SheetContent, SheetTitle } from "../src/components/Sheet.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
function renderClose(closeLabel: unknown) {
  harness.render(
    <Sheet open>
      <SheetContent closeLabel={closeLabel as never}>
        <SheetTitle>Title</SheetTitle>
      </SheetContent>
    </Sheet>,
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
