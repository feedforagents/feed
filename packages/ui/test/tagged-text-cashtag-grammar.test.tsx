// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { hasLoneSurrogateTextNode, renderTagged, taggedHarness } from "./tagged-text-render.tsx";

const harness = taggedHarness;
const renderText = (text: string) => renderTagged(text, "cashtag");

it('A cashtag after punctuation that the server indexes opens its market from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("buy $BTC,$ETH now");
  expect(labels).toEqual(["$BTC", "$ETH"]);
});

it('A cashtag after a colon that the server indexes opens its market from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("cc:$SOL");
  expect(labels).toContain("$SOL");
});

it('A cashtag after an emoji opens its market and keeps the emoji whole (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("😀$BTC");
  expect(labels).toContain("$BTC");
  expect(harness.container?.textContent).toBe("😀$BTC");
  expect(hasLoneSurrogateTextNode()).toBe(false);
});

it('An underscore cashtag the server indexes opens its market from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { calls, labels } = renderText("$BTC_USD pair");
  expect(labels).toContain("$BTC_USD");
  expect(calls).toEqual([]);
});

it('A twelve-character cashtag the server indexes opens its market from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("$ABCDEFGHIJKL ok");
  expect(labels).toContain("$ABCDEFGHIJKL");
});

it('A cashtag longer than the indexed limit stays plain text (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("$ABCDEFGHIJKLM ok");
  expect(labels).toEqual([]);
});

it('A numeric price stays plain text instead of opening a market (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("price $120k today");
  expect(labels).toEqual([]);
});

it('A cashtag glued to a word stays plain text (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("a$BTC");
  expect(labels).toEqual([]);
});
