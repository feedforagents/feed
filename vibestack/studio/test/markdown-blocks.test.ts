import { expect, it } from "vitest";
import { blocksOf, fenceText } from "../src/markdown.ts";

it("keeps a fenced code block with a blank line in it whole", () => {
  const text = "Intro\n\n```ts\nconst a = 1;\n\nconst b = 2;\n```\n\nAfter";
  expect(blocksOf(text)).toEqual(["Intro", "```ts\nconst a = 1;\n\nconst b = 2;\n```", "After"]);
  expect(fenceText(blocksOf(text)[1])).toBe("const a = 1;\n\nconst b = 2;");
});

it("keeps every line of a fence whose closing fence is missing", () => {
  expect(blocksOf("```ts\nline1\nline2")).toEqual(["```ts\nline1\nline2"]);
  expect(fenceText("```ts\nline1\nline2")).toBe("line1\nline2");
});

it("splits prose at blank lines and a fence from the prose it touches", () => {
  expect(blocksOf("One\n\nTwo")).toEqual(["One", "Two"]);
  expect(blocksOf("Intro\n~~~sh\necho a\n\necho b\n~~~\nAfter")).toEqual(["Intro", "~~~sh\necho a\n\necho b\n~~~", "After"]);
  expect(blocksOf("")).toEqual([]);
});
