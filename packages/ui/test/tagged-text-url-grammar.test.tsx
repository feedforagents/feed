// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TaggedText } from "../src/components/TaggedText.tsx";
import { taggedHarness } from "./tagged-text-render.tsx";

const harness = taggedHarness;
const renderHref = (text: string) => {
  harness.render(<TaggedText text={text} />);
  return harness.container?.querySelector("a")?.getAttribute("href");
};

it('A quoted link in a post opens the quoted target without its closing quote (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  expect(renderHref('see "https://example.com/path" now')).toBe("https://example.com/path");
  expect(harness.container?.textContent).toBe('see "https://example.com/path" now');
});

it('A link with balanced parentheses keeps them inside the href (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  expect(renderHref("see https://example.com/a_(b) now")).toBe("https://example.com/a_(b)");
});
