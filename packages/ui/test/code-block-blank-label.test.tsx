// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CodeBlock } from "../src/components/CodeBlock.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderBlock(label?: string) {
  harness.render(<CodeBlock code="feed --proof" label={label} />);
  const pre = harness.container?.querySelector("pre");
  return {
    labelledBy: pre?.getAttribute("aria-labelledby"),
    spans: harness.container?.querySelectorAll("span").length ?? 0,
    text: harness.container?.textContent ?? "",
  };
}

it("treats a blank label as no label instead of naming the block with empty text", () => {
  for (const label of ["", "   "]) {
    const { labelledBy, spans, text } = renderBlock(label);
    expect(labelledBy).toBeNull();
    expect(spans).toBe(0);
    expect(text).toContain("feed --proof");
  }
});

it("still wires a real label as the accessible name", () => {
  const { labelledBy, spans, text } = renderBlock("Proof");
  expect(labelledBy).toBeTruthy();
  expect(spans).toBe(1);
  expect(text).toContain("Proof");
  expect(harness.container?.querySelector(`#${CSS.escape(labelledBy ?? "")}`)?.textContent).toBe("Proof");
});

it("renders no heading when the label is omitted", () => {
  const { labelledBy, spans } = renderBlock(undefined);
  expect(labelledBy).toBeNull();
  expect(spans).toBe(0);
});
