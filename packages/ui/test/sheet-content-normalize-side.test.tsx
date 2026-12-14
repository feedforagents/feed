// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Sheet, SheetContent, SheetTitle } from "../src/components/Sheet.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
function renderSheet(side: unknown, closeLabel?: unknown) {
  harness.render(
    <Sheet open>
      <SheetContent side={side as never} closeLabel={closeLabel as never}>
        <SheetTitle>Panel</SheetTitle>
      </SheetContent>
    </Sheet>,
  );
  return document.body.querySelector('[role="dialog"]');
}
it("normalizes a miscased or padded side", () => {
  expect(renderSheet(" LEFT ")?.className).toContain("left-0");
  expect(renderSheet("Bottom")?.className).toContain("bottom-0");
});
it("falls back to right and a default close label", () => {
  const dialog = renderSheet("bogus", "   ");
  expect(dialog?.className).toContain("right-0");
  expect(dialog?.querySelector("button")?.getAttribute("aria-label")).toBe("Close");
  expect(renderSheet(undefined)?.className).toContain("right-0");
});
