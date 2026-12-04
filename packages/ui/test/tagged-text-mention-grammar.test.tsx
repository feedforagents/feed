// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { hasLoneSurrogateTextNode, renderTagged, taggedHarness } from "./tagged-text-render.tsx";

const harness = taggedHarness;
const renderText = (text: string) => renderTagged(text, "mention");

it('A mention after punctuation that the server notifies opens its profile from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("hello,@alice");
  expect(labels).toContain("@alice");
});

it('A mention after a colon that the server notifies opens its profile from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("cc:@alice");
  expect(labels).toContain("@alice");
});

it('A mention after an emoji opens its profile and keeps the emoji whole (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("😀@alice");
  expect(labels).toContain("@alice");
  expect(harness.container?.textContent).toBe("😀@alice");
  expect(hasLoneSurrogateTextNode()).toBe(false);
});

it('A doubled at-sign opens the profile the server notifies from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { calls, labels } = renderText("@@alice ok");
  expect(labels).toContain("@alice");
  expect(labels).not.toContain("@@alice");
  expect(calls).toEqual([]);
});

it('A mention glued to a word stays plain text (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("mail bob@example.com");
  expect(labels).not.toContain("@example");
});

it('An ordinary spaced mention still opens its profile from the post body (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("nice take @alice");
  expect(labels).toContain("@alice");
});

it('A one-character mention that no account can hold stays plain text (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText("@a ok");
  expect(labels).not.toContain("@a");
});

it('A mention longer than any account handle stays plain text instead of opening a truncated profile (spec/app/navigation.md, "Story: Browse public world content without a login wall")', () => {
  const { labels } = renderText(`@${"a".repeat(33)} ok`);
  expect(labels).toEqual([]);
});
