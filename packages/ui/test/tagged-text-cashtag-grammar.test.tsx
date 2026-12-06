// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { hasLoneSurrogateTextNode, renderTagged, taggedHarness } from "./tagged-text-render.tsx";

const harness = taggedHarness;
const renderText = (text: string) => renderTagged(text, "cashtag");

it('Cashtags separated by a comma that the server indexes both open their markets from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("$NVDAI,$TSLAI");
  expect(labels).toEqual(["$NVDAI", "$TSLAI"]);
});

it('A cashtag after a colon that the server indexes opens its market from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("cc:$NVDAI");
  expect(labels).toContain("$NVDAI");
});

it('A cashtag after an emoji opens its market and keeps the emoji whole (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("😀$NVDAI");
  expect(labels).toContain("$NVDAI");
  expect(harness.container?.textContent).toBe("😀$NVDAI");
  expect(hasLoneSurrogateTextNode()).toBe(false);
});

it('An eleven-character cashtag indexed for trending opens its market from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("$ABCDEFGHIJK ok");
  expect(labels).toContain("$ABCDEFGHIJK");
});

it('An underscore cashtag indexed for trending opens its market from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("$A_B ok");
  expect(labels).toContain("$A_B");
});

it('An ordinary spaced cashtag still opens its market from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("ordinary $NVDAI ok");
  expect(labels).toContain("$NVDAI");
});

it('A numeric price stays plain text (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("price $120k");
  expect(labels).toEqual([]);
});

it('A cashtag glued to a word stays plain text (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("glued a$NVDAI");
  expect(labels).toEqual([]);
});

it('A cashtag longer than the indexed limit stays plain text instead of opening a truncated market (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText(`$${"A".repeat(13)} ok`);
  expect(labels).toEqual([]);
});
