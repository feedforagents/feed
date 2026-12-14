// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CodeBlock } from "../src/components/CodeBlock.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("treats a blank CodeBlock label as absent", () => {
  harness.render(<CodeBlock code="x" label="   " />);
  expect(harness.container?.querySelector("span")).toBeNull();
  expect(harness.container?.querySelector("pre")?.getAttribute("aria-labelledby")).toBeNull();
});
it("trims and keeps a real CodeBlock label", () => {
  harness.render(<CodeBlock code="x" label="  Proof  " />);
  expect(harness.container?.querySelector("span")?.textContent).toBe("Proof");
});
