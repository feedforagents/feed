import { expect, it } from "vitest";
import { decodeExplore, decodeTrendingList } from "../src/web/types.ts";

it("a trending post count that is not a count reads as a count", () => {
  const trending = decodeTrendingList([
    { tag: "alpha", postCount: 2.9 },
    { tag: "beta", postCount: 1.9 },
    { tag: "gamma", postCount: 0.5 },
  ]);
  expect(trending.map((t) => t.subtitle)).toEqual(["2 posts", "1 post", undefined]);
  const explore = decodeExplore({
    search: {
      tags: [
        { tag: "alpha", postCount: 3.7 },
        { tag: "beta", postCount: -2 },
      ],
    },
  });
  expect(explore.tags.map((t) => t.postCount)).toEqual([3, 0]);
});
