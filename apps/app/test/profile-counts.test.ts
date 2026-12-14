import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a profile count that is not a count reads as a count", () => {
  const bundle = decodeProfileBundle({
    profile: {
      id: "alice",
      handle: "alice",
      postsCount: 3.7,
      followersCount: 2.9,
      followingCount: -1,
      tradeCount: 4.2,
      openPositionCount: Number.NaN,
      balanceCents: Number.NaN,
    },
  }, null);
  expect(bundle?.postsCount).toBe(3);
  expect(bundle?.summary.followersCount).toBe(2);
  expect(bundle?.summary.followingCount).toBe(0);
  expect(bundle?.tradeCount).toBe(4);
  expect(bundle?.openPositionCount).toBeNull();
  expect(bundle?.summary.balancePts).toBeUndefined();
});
