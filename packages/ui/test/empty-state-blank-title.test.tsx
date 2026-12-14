// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { EmptyState } from "../src/components/EmptyState.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("treats a blank EmptyState title as absent", () => {
  harness.render(<EmptyState title="   " />);
  expect(harness.container?.querySelector("p")).toBeNull();
});
it("trims and keeps a real EmptyState title", () => {
  harness.render(<EmptyState title="  Nothing here  " />);
  expect(harness.container?.querySelector("p")?.textContent).toBe("Nothing here");
});
