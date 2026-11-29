// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TaggedText } from "../src/components/TaggedText.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderText(text: string) {
  const calls: string[] = [];
  harness.render(
    <TaggedText
      text={text}
      onHashtagClick={(tag) => calls.push(tag)}
    />,
  );
  const buttons = [...(harness.container?.querySelectorAll("button") ?? [])];
  return { calls, labels: buttons.map((b) => b.textContent) };
}

it('A digit-start hashtag indexed for trending opens its tag from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("#1st place");
  expect(labels).toContain("#1st");
});

it('A numeric hashtag indexed for trending opens its tag from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("#20261 outlook");
  expect(labels).toContain("#20261");
});

it('An underscore-start hashtag indexed for trending opens its tag from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("#_private tag");
  expect(labels).toContain("#_private");
});

it('A one-character hashtag that is never indexed stays plain text (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("#a ok");
  expect(labels).not.toContain("#a");
});

it('An ordinary letter-start hashtag still opens its tag from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("#hello fun");
  expect(labels).toContain("#hello");
});

it('A hashtag after punctuation that the server indexes opens its tag from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("hello,#hello");
  expect(labels).toContain("#hello");
});

it('A hash glued to a word stays plain text (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("a#hello");
  expect(labels).not.toContain("#hello");
});

it('A doubled hash opens the tag the server indexes from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("##ab ok");
  expect(labels).toContain("#ab");
  expect(labels).not.toContain("##ab");
});

it('A hashtag after an emoji opens its tag and keeps the emoji whole (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("😀#ab");
  expect(labels).toContain("#ab");
  expect(harness.container?.textContent).toBe("😀#ab");
  const walker = document.createTreeWalker(harness.container as Node, NodeFilter.SHOW_TEXT);
  const textNodes: string[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode.textContent ?? "");
  expect(textNodes.some((node) => /^[\uD800-\uDFFF]$/.test(node))).toBe(false);
});

it('A hashtag longer than the indexed limit stays plain text (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText(`#${"a".repeat(41)} ok`);
  expect(labels).toEqual([]);
});
