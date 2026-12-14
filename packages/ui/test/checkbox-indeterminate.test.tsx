// @vitest-environment happy-dom
import { act } from "react";
import { expect, it } from "vitest";
import { Checkbox } from "../src/components/Checkbox.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function checkbox(): HTMLButtonElement {
  const el = harness.container?.querySelector<HTMLButtonElement>("button[role='checkbox']");
  expect(el, "checkbox").not.toBeNull();
  return el as HTMLButtonElement;
}

function pathD(): string | null {
  return harness.container?.querySelector("svg path")?.getAttribute("d") ?? null;
}

it("an indeterminate checkbox shows a dash, not the checked tick", () => {
  harness.render(<Checkbox aria-label="Select all" checked="indeterminate" />);
  const el = checkbox();
  expect(el.getAttribute("aria-checked")).toBe("mixed");
  expect(el.getAttribute("data-state")).toBe("indeterminate");
  expect(el.className).toContain("data-[state=indeterminate]:bg-primary");
  expect(pathD()).toBe("M3 8h10");
});

it("a checked checkbox still shows the tick", () => {
  harness.render(<Checkbox aria-label="Select all" checked />);
  expect(checkbox().getAttribute("aria-checked")).toBe("true");
  expect(pathD()).toBe("m3 8.5 3.5 3.5 6.5-8");
});

it("an uncontrolled indeterminate checkbox becomes a tick once clicked", () => {
  harness.render(<Checkbox aria-label="Select all" defaultChecked="indeterminate" />);
  expect(pathD()).toBe("M3 8h10");
  act(() => {
    checkbox().click();
  });
  expect(checkbox().getAttribute("aria-checked")).toBe("true");
  expect(pathD()).toBe("m3 8.5 3.5 3.5 6.5-8");
});
