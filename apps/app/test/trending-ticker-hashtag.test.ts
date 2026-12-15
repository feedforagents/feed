import { expect, it } from "vitest";
import { decodeTrendingList } from "../src/web/types.ts";

it("a trending ticker tag does not read as a hashtag", () => {
  expect(decodeTrendingList([{ tag: "$BTC", kind: "hashtag" }])[0]?.financial).toBe(true);
});
