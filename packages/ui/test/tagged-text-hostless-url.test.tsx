// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { TaggedText } from "../src/components/TaggedText.tsx";
import { taggedHarness } from "./tagged-text-render.tsx";

const harness = taggedHarness;
const links = (text: string) => {
  harness.render(<TaggedText text={text} />);
  return [...(harness.container?.querySelectorAll("a") ?? [])].map((a) => a.getAttribute("href"));
};

it("a scheme followed only by sentence punctuation stays plain text, not a hostless link", () => {
  expect(links("see https://. ok")).toEqual([]);
  expect(harness.container?.textContent).toBe("see https://. ok");
  expect(links("see https://, ok")).toEqual([]);
  expect(links("(see https://)")).toEqual([]);
});

it("a scheme with a path but no host stays plain text", () => {
  expect(links("see https:///markets ok")).toEqual([]);
  expect(harness.container?.textContent).toBe("see https:///markets ok");
});

it("an ordinary URL still links without its trailing sentence punctuation", () => {
  expect(links("see https://example.com. ok")).toEqual(["https://example.com"]);
  expect(harness.container?.textContent).toBe("see https://example.com. ok");
});
