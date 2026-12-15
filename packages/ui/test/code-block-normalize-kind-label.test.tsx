// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CodeBlock } from "../src/components/CodeBlock.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("normalizes CodeBlock kind, falls back to code, and treats a blank label as absent", () => {
  harness.render(<CodeBlock code="hello" kind={" PROSE " as never} label="   " />);
  const prose = harness.container?.querySelector("pre");
  expect(prose?.getAttribute("class")).toContain("font-sans");
  expect(prose?.hasAttribute("aria-labelledby")).toBe(false);
  expect(harness.container?.querySelector("span")).toBeNull();
  harness.render(<CodeBlock code="hello" kind={"yaml" as never} label=" Proof " />);
  const code = harness.container?.querySelector("pre");
  expect(code?.getAttribute("class")).toContain("font-mono");
  expect(code?.hasAttribute("aria-labelledby")).toBe(true);
  expect(harness.container?.querySelector("span")?.textContent).toBe("Proof");
});
it("keeps a valid CodeBlock kind and label", () => {
  harness.render(<CodeBlock code="hello" kind="code" label="Proof" />);
  expect(harness.container?.querySelector("pre")?.getAttribute("class")).toContain("font-mono");
  expect(harness.container?.querySelector("span")?.textContent).toBe("Proof");
});
