// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("drops explore search tags that are only a hashtag or cashtag prefix", () => {
  const decoded = decodeExplore({
    search: {
      tags: ["#", "$", "##", { tag: "#", kind: "hashtag", postCount: 3 }, { tag: "$", kind: "ticker", postCount: 2 }, "#gardens", { tag: "$FEED", kind: "ticker", postCount: 4 }],
    },
  });
  expect(decoded.tags).toEqual([
    { tag: "gardens", kind: "hashtag", postCount: 0 },
    { tag: "FEED", kind: "ticker", postCount: 4 },
  ]);
});
