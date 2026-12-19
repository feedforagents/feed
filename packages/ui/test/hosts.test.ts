import { expect, test } from "vitest";
import { splitTextSegments } from "../src/lib/hosts.ts";

test("a pattern without a capture group keeps its matched text, marked matched", () => {
  const segments = splitTextSegments("run https://feed.fun/mcp now", /https?:\/\/[^\s/]+\//u);
  expect(segments.map((s) => s.text).join("")).toBe("run https://feed.fun/mcp now");
  expect(segments.filter((s) => s.matched).map((s) => s.text)).toEqual(["https://feed.fun/"]);
});

test("the capturing pattern CommandBlock passes segments the same way", () => {
  const segments = splitTextSegments("see https://feed.fun/mcp", /(https?:\/\/[^/\s]+\/)/u);
  expect(segments.map((s) => [s.text, s.matched])).toEqual([
    ["see ", false],
    ["https://feed.fun/", true],
    ["mcp", false],
  ]);
});

test("text with no match, and empty text, stay one unmatched segment", () => {
  expect(splitTextSegments("plain", /x/u)).toEqual([{ key: "0:5", text: "plain", matched: false }]);
  expect(splitTextSegments("", /x/u)).toEqual([{ key: "0:0", text: "", matched: false }]);
});
