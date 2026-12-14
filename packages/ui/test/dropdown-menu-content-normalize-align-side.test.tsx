// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../src/components/DropdownMenu.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
function renderContent(align: unknown, side: unknown) {
  harness.render(
    <DropdownMenu open>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent align={align as never} side={side as never}>
        <DropdownMenuItem>Item</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  return document.body.querySelector("[data-radix-popper-content-wrapper] > *") ?? document.body.querySelector('[role="menu"]');
}
it("normalizes a miscased or padded align and side", () => {
  const content = renderContent(" END ", "Top");
  expect(content?.getAttribute("data-align")).toBe("end");
  expect(content?.getAttribute("data-side")).toBe("top");
});
it("falls back to center/bottom for unknown or missing values", () => {
  const bogus = renderContent("bogus", "bogus");
  expect(bogus?.getAttribute("data-align")).toBe("center");
  expect(bogus?.getAttribute("data-side")).toBe("bottom");
  const missing = renderContent(undefined, undefined);
  expect(missing?.getAttribute("data-align")).toBe("center");
  expect(missing?.getAttribute("data-side")).toBe("bottom");
});
