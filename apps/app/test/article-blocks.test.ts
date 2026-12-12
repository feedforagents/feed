// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { splitArticleBlocks } from "../src/web/screens/article-blocks.ts";

it("a heading line does not swallow the paragraph under it", () => {
  expect(splitArticleBlocks("## Market impact\nPrices moved sharply.\n\nNext paragraph.")).toEqual([
    "## Market impact",
    "Prices moved sharply.",
    "Next paragraph.",
  ]);
  expect(splitArticleBlocks("Intro line\n## Later heading\nBody text.")).toEqual([
    "Intro line",
    "## Later heading",
    "Body text.",
  ]);
});
