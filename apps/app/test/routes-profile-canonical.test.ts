// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { parseLocation } from "../src/web/routes.ts";

it("profile alias routes canonicalize to /u/<handle> and replace", () => {
  for (const alias of ["/actors/foo", "/orgs/foo", "/profile/foo", "/u/id/foo", "/u/%40foo"]) {
    const parsed = parseLocation(alias, "");
    expect(parsed.route).toBe("Profile");
    expect(parsed.profileHandle).toBe("foo");
    expect(parsed.canonicalPath).toBe("/u/foo");
    expect(parsed.replaceCanonical).toBe(true);
  }
  const withSearch = parseLocation("/actors/foo", "?tab=posts");
  expect(withSearch.canonicalPath).toBe("/u/foo?tab=posts");
  expect(withSearch.replaceCanonical).toBe(true);
});

it("already-canonical profile routes do not replace", () => {
  const canonical = parseLocation("/u/foo", "");
  expect(canonical.canonicalPath).toBe("/u/foo");
  expect(canonical.replaceCanonical).toBe(false);
  const own = parseLocation("/profile", "");
  expect(own.route).toBe("Profile");
  expect(own.profileHandle).toBeNull();
  expect(own.canonicalPath).toBe("/profile");
  expect(own.replaceCanonical).toBe(false);
});
