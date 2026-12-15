import { expect, it } from "vitest";
import { decodeTrendingList } from "../src/web/types.ts";

it("a trending tag sent twice reads once in the trending list", () => {
  const rows = decodeTrendingList([
    { tag: "#Feed", kind: "hashtag", postCount: 3 },
    { tag: "feed", kind: "hashtag", postCount: 9 },
    { tag: "$ACME", kind: "ticker", postCount: 2 },
    { tag: "acme", kind: "ticker", postCount: 7 },
  ]);
  expect(rows.map((r) => r.title)).toEqual(["#Feed", "$ACME"]);
});
