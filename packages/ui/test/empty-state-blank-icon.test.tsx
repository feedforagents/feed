// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { EmptyState } from "../src/components/EmptyState.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a blank EmptyState icon renders no decorative icon row", () => {
  harness.render(<EmptyState title="Nothing here" icon="   " />);
  expect(harness.container?.querySelector("[aria-hidden]")).toBeNull();
  expect(harness.container?.textContent).toContain("Nothing here");
  harness.render(<EmptyState title="Nothing here" icon={<span>?</span>} />);
  expect(harness.container?.querySelector("[aria-hidden]")?.textContent).toContain("?");
});
