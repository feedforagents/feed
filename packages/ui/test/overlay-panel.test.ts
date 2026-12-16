import { expect, test } from "vitest";
import { panel } from "../src/lib/overlay.ts";

test("a dialog panel taller than the viewport is capped and scrolls instead of clipping its actions", () => {
  const classes = panel.split(" ");
  expect(classes).toContain("max-h-[calc(100dvh-2rem)]");
  expect(classes).toContain("overflow-y-auto");
  // The existing width cap and centering are unchanged.
  expect(classes).toContain("w-[calc(100%-2rem)]");
  expect(classes).toContain("max-w-md");
  expect(classes).toContain("-translate-1/2");
});
