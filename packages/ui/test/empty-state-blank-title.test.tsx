// @vitest-environment happy-dom
import type { ReactElement } from "react";
import { expect, it } from "vitest";
import { EmptyState } from "../src/components/EmptyState.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderState(node: ReactElement) {
  harness.render(node);
  return harness.container;
}

it("does not render an empty title paragraph for a blank title", () => {
  const container = renderState(
    <EmptyState title="   ">
      <button type="button">New order</button>
    </EmptyState>,
  );
  expect(container?.querySelector("p")).toBeNull();
  expect(container?.querySelector("button")?.textContent).toBe("New order");
});

it("does not render an empty title paragraph for an empty title", () => {
  const container = renderState(<EmptyState title="" />);
  expect(container?.querySelector("p")).toBeNull();
});

it("keeps a real title unchanged", () => {
  const container = renderState(<EmptyState title="  No orders  " />);
  expect(container?.querySelector("p")?.textContent).toBe("  No orders  ");
});
