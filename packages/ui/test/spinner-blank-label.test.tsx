// @vitest-environment happy-dom
import type { ReactElement } from "react";
import { expect, it } from "vitest";
import { Spinner } from "../src/components/Spinner.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderSpinner(node: ReactElement) {
  harness.render(node);
  return harness.container?.querySelector("svg");
}

it("falls back to the default label for a blank label", () => {
  expect(renderSpinner(<Spinner label="   " />)?.getAttribute("aria-label")).toBe("Loading");
});

it("falls back to the default label for an empty label", () => {
  expect(renderSpinner(<Spinner label="" />)?.getAttribute("aria-label")).toBe("Loading");
});

it("keeps a real label unchanged", () => {
  expect(renderSpinner(<Spinner label="  Loading feed  " />)?.getAttribute("aria-label")).toBe("  Loading feed  ");
});

it("still lets callers hide the spinner from assistive technology", () => {
  const svg = renderSpinner(<Spinner aria-hidden />);
  expect(svg?.getAttribute("aria-hidden")).toBe("true");
  expect(svg?.getAttribute("aria-label")).toBe("Loading");
});
