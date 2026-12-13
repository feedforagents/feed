// @vitest-environment happy-dom
// spec/app/navigation.md, "Route navigation respects public visibility, mode hiding, and auth gates"
import { expect, it } from "vitest";
import { parseLocation } from "../src/web/routes.ts";

it("a trending route spelled with a leading hashtag parses as the bare tag", () => {
  const parsed = parseLocation("/trending/%23btc", "");
  expect(parsed.route).toBe("Explore");
  expect(parsed.trendingTag).toBe("btc");
  expect(parsed.exploreQuery).toBe("btc");
  expect(parsed.canonicalPath).toBe("/trending/btc");
  expect(parseLocation("/trending/%23%23btc", "").trendingTag).toBe("btc");
});

it("bare tags and internal hashes parse as before, a lone hashtag falls back home", () => {
  expect(parseLocation("/trending/btc", "").trendingTag).toBe("btc");
  expect(parseLocation("/trending/c%23", "").trendingTag).toBe("c#");
  const lone = parseLocation("/trending/%23", "");
  expect(lone.route).toBe("Home");
  expect(lone.trendingTag).toBeNull();
});
