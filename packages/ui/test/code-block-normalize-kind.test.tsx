// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CodeBlock } from "../src/components/CodeBlock.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
function renderBlock(kind: unknown) {
  harness.render(<CodeBlock code="hello" kind={kind as never} />);
  return document.body.querySelector('[role="group"]');
}
it("normalizes a miscased or padded kind", () => {
  const prose = renderBlock(" PROSE ");
  expect(prose?.className).toContain("font-sans");
  expect(prose?.querySelector("code")).toBeNull();
  const code = renderBlock("Code");
  expect(code?.className).toContain("font-mono");
  expect(code?.querySelector("code")?.textContent).toBe("hello");
});
it("falls back to code for an unknown or missing kind", () => {
  expect(renderBlock("bogus")?.className).toContain("font-mono");
  expect(renderBlock(undefined)?.querySelector("code")?.textContent).toBe("hello");
});
