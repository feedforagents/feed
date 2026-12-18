// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CopyButton } from "../src/components/CopyButton.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a CopyButton with empty text is disabled instead of clearing the clipboard", () => {
  harness.render(<CopyButton text="" label="Copy" />);
  expect(harness.container?.querySelector("button")?.disabled).toBe(true);
  harness.render(<CopyButton text="hello" label="Copy" />);
  expect(harness.container?.querySelector("button")?.disabled).toBe(false);
});
