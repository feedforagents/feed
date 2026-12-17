// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { routeToPath } from "../src/web/routes.ts";

it("routeToPath treats blank ids as absent instead of encoding whitespace", () => {
  expect(routeToPath("PostDetail", { postId: "  " })).toBe("/");
  expect(routeToPath("Explore", { articleId: " " })).toBe("/explore");
  expect(routeToPath("Profile", { profileHandle: "@" })).toBe("/profile");
});

it("routeToPath trims ids and strips the @ from a profile handle", () => {
  expect(routeToPath("PostDetail", { postId: " p1 " })).toBe("/post/p1");
  expect(routeToPath("Profile", { profileHandle: " @bob " })).toBe("/u/bob");
});
