import { expect, it } from "vitest";
import { parseLocation } from "../src/web/routes.ts";

it("a post, article or trending route whose canonical path differs replaces it", () => {
  expect(parseLocation("/post/%20abc%20", "")).toMatchObject({ postId: "abc", canonicalPath: "/post/abc", replaceCanonical: true });
  expect(parseLocation("/article/%20abc%20", "?ref=x")).toMatchObject({ articleId: "abc", canonicalPath: "/article/abc?ref=x", replaceCanonical: true });
  expect(parseLocation("/trending/btc", "?ref=x")).toMatchObject({ trendingTag: "btc", canonicalPath: "/trending/btc", replaceCanonical: true });
  expect(parseLocation("/comment/abc", "")).toMatchObject({ canonicalPath: "/post/abc", replaceCanonical: true });
});

it("a route already spelled canonically does not replace it", () => {
  expect(parseLocation("/post/abc", "")).toMatchObject({ canonicalPath: "/post/abc", replaceCanonical: false });
  expect(parseLocation("/article/abc", "?ref=x")).toMatchObject({ canonicalPath: "/article/abc?ref=x", replaceCanonical: false });
  expect(parseLocation("/trending/btc", "")).toMatchObject({ canonicalPath: "/trending/btc", replaceCanonical: false });
});
