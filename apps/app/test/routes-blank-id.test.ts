// @vitest-environment happy-dom
import { expect, test } from "vitest";
import { parseLocation } from "../src/web/routes.ts";

test("a detail path whose id is only whitespace reads as an unknown route, not a blank detail page", () => {
  for (const path of ["/post/%20", "/article/%20", "/trending/%20", "/markets/perps/%20", "/markets/predictions/%20"]) {
    const parsed = parseLocation(path, "");
    expect(parsed.route, path).toBe("Home");
    expect(parsed.canonicalPath, path).toBe("/");
    expect(parsed.replaceCanonical, path).toBe(true);
  }
  expect(parseLocation("/post/abc", "").postId).toBe("abc");
});
