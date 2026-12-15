// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { EmptyState } from "../src/components/EmptyState.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("falls back to a default EmptyState title for a blank one", () => {
  harness.render(<EmptyState title="   " />);
  expect(harness.container?.querySelector("p")?.textContent).toBe("Nothing here yet");
});
it("keeps a valid EmptyState title", () => {
  harness.render(<EmptyState title="No posts yet" />);
  expect(harness.container?.querySelector("p")?.textContent).toBe("No posts yet");
});
