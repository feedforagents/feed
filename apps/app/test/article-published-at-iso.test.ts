import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("read an article published-at sent as an ISO timestamp", () => {
  const article = decodeArticle({ id: "a1", title: "t", publishedAt: "2023-11-14T22:13:20.000Z", timestamp: "2023-11-14T22:13:20.000Z" });
  expect(article?.publishedAtMs).toBe(1_700_000_000_000);
  expect(article?.timestamp).toMatch(/^2023-11-1[45]$/u);
});
