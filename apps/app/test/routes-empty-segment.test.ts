// @vitest-environment happy-dom
// spec/app/navigation.md, "Route navigation respects public visibility, mode hiding, and auth gates"
import { expect, it } from "vitest";
import { parseLocation } from "../src/web/routes.ts";

it("a whitespace-only route segment falls back home instead of an empty id", () => {
  for (const path of [
    "/post/%20",
    "/comment/%09",
    "/article/%20",
    "/trending/%20",
    "/markets/perps/%20",
    "/markets/predictions/%20",
    "/u/%20",
    "/u/%40",
  ]) {
    const parsed = parseLocation(path, "");
    expect(parsed.route).toBe("Home");
    expect(parsed.postId).toBeNull();
    expect(parsed.articleId).toBeNull();
    expect(parsed.trendingTag).toBeNull();
    expect(parsed.queryTicker).toBeNull();
    expect(parsed.marketId).toBeNull();
    expect(parsed.profileHandle).toBeNull();
    expect(parsed.canonicalPath).toBe("/");
    expect(parsed.replaceCanonical).toBe(true);
  }
});

it("non-empty route segments still parse as before", () => {
  expect(parseLocation("/post/abc123", "").postId).toBe("abc123");
  expect(parseLocation("/u/@alice", "").profileHandle).toBe("alice");
  expect(parseLocation("/markets/perps/nvdai", "").queryTicker).toBe("NVDAI");
  expect(parseLocation("/trending/ai", "").trendingTag).toBe("ai");
});
