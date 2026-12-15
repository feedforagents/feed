import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("read an article published-at in seconds as milliseconds", () => {
  const article = decodeArticle({ id: "a1", title: "t", publishedAt: 1_700_000_000 });
  expect(article?.publishedAtMs).toBe(1_700_000_000_000);
});
