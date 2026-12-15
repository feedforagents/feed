import { expect, it } from "vitest";
import { decodeExplore, decodeTrendingList } from "../src/web/types.ts";

it("read a padded trending or search tag kind as the kind it names", () => {
  expect(decodeTrendingList([{ tag: "BTC", kind: " ticker " }])[0]?.financial).toBe(true);
  expect(decodeExplore({ search: { tags: [{ tag: "BTC", kind: " ticker " }] } }).tags[0]?.kind).toBe("ticker");
  expect(decodeTrendingList([{ tag: "gm", kind: "hashtag" }])[0]?.financial).toBe(false);
});
