import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("profile counts that are negative or fractional read as whole counts", () => {
  const bundle = decodeProfileBundle({ profile: { id: "a1", handle: "a", postsCount: -2, followersCount: 1.5, followingCount: -1, tradeCount: -3, openPositionCount: 2.5 }, posts: [] }, null);
  expect(bundle?.postsCount).toBe(0);
  expect(bundle?.summary.followersCount).toBe(1);
  expect(bundle?.summary.followingCount).toBe(0);
  expect(bundle?.tradeCount).toBe(0);
  expect(bundle?.openPositionCount).toBe(2);
});
