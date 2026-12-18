// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CommandBlock } from "../src/components/CommandBlock.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a CommandBlock with a blank command renders nothing instead of an empty copyable region", () => {
  harness.render(<CommandBlock command="   " />);
  expect(harness.container?.textContent).toBe("");
  expect(harness.container?.querySelector("pre")).toBeNull();
  harness.render(<CommandBlock command="ls -la" />);
  expect(harness.container?.textContent).toContain("ls -la");
});
