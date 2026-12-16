import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article with no organization does not carry a cover image", () => {
  const data = decodeArticle({ id: "a1", coverImageUrl: "https://example.com/cover.png" });
  expect(data?.coverImageUrl).toBeUndefined();
});
