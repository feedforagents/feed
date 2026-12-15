import { expect, it } from "vitest";
import { decodeExplore, decodeTrendingList } from "../src/web/types.ts";

it("read a trending or search tag kind case-insensitively", () => {
  const trending = decodeTrendingList([{ tag: "ACME", kind: "Ticker" }]);
  expect(trending[0]?.financial).toBe(true);
  const explore = decodeExplore({
    search: {
      tags: [
        { tag: "ACME", kind: "Ticker" },
        { tag: "news", kind: "Hashtag" },
      ],
    },
  });
  expect(explore.tags.map((t) => t.kind)).toEqual(["ticker", "hashtag"]);
});
