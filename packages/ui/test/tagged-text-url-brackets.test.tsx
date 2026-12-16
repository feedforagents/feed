// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TaggedText } from "../src/components/TaggedText.tsx";
import { taggedHarness } from "./tagged-text-render.tsx";

const harness = taggedHarness;
const links = (text: string) => {
  harness.render(<TaggedText text={text} />);
  return [...(harness.container?.querySelectorAll("a") ?? [])].map((a) => a.getAttribute("href"));
};

it("a link to an IPv6 host keeps its closing bracket", () => {
  expect(links("see https://[::1] ok")).toEqual(["https://[::1]"]);
  expect(harness.container?.textContent).toBe("see https://[::1] ok");
});

it("a bracketed path segment keeps its closing bracket, sentence punctuation after it does not", () => {
  expect(links("see https://example.com/a[1].")).toEqual(["https://example.com/a[1]"]);
  expect(harness.container?.textContent).toBe("see https://example.com/a[1].");
});

it("an unbalanced closing bracket is still sentence punctuation, not part of the link", () => {
  expect(links("[see https://example.com/a]")).toEqual(["https://example.com/a"]);
  expect(links("(see https://example.com/a).")).toEqual(["https://example.com/a"]);
  expect(links("see https://example.com/(a).")).toEqual(["https://example.com/(a)"]);
});
