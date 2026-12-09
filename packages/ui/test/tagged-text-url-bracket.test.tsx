// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TaggedText } from "../src/components/TaggedText.tsx";
import { taggedHarness } from "./tagged-text-render.tsx";

function hrefOf(text: string): string | null {
  taggedHarness.render(<TaggedText text={text} />);
  return taggedHarness.container?.querySelector("a")?.getAttribute("href") ?? null;
}

it("keeps a balanced closing bracket that belongs to the URL", () => {
  expect(hrefOf("docs http://[::1] now")).toBe("http://[::1]");
  expect(hrefOf("see https://example.com/[draft] ok")).toBe("https://example.com/[draft]");
  expect(hrefOf("see https://example.com/{draft} ok")).toBe("https://example.com/{draft}");
});

it("still drops an unbalanced closing bracket after the URL", () => {
  expect(hrefOf("see [https://example.com/path] ok")).toBe("https://example.com/path");
  expect(hrefOf("see (https://example.com/path) ok")).toBe("https://example.com/path");
});

it("keeps balanced parentheses and drops trailing punctuation", () => {
  expect(hrefOf("see https://example.com/a_(b) ok")).toBe("https://example.com/a_(b)");
  expect(hrefOf("see https://example.com/[draft]. ok")).toBe("https://example.com/[draft]");
});
