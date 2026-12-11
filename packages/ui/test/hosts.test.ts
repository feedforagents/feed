import { expect, test } from "vitest";
import { splitTextSegments } from "../src/lib/hosts.ts";

const shape = (text: string, pattern: RegExp) =>
  splitTextSegments(text, pattern).map((segment) => `${segment.text}|${segment.matched ? 1 : 0}`);

test("a pattern without a capture group still keeps its matches as matched segments", () => {
  expect(shape("a1b2c", /\d/)).toEqual(["a|0", "1|1", "b|0", "2|1", "c|0"]);
  expect(shape("12", /\d/)).toEqual(["|0", "1|1", "|0", "2|1", "|0"]);
});

test("a capturing pattern segments the same way, and no match is one plain segment", () => {
  expect(shape("a1b", /(\d)/)).toEqual(["a|0", "1|1", "b|0"]);
  expect(shape("abc", /\d/)).toEqual(["abc|0"]);
  expect(shape("a1b2", /\d/g)).toEqual(["a|0", "1|1", "b|0", "2|1", "|0"]);
});
