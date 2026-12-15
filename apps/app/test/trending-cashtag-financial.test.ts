import { expect, it } from "vitest";
import { decodeTrendingList } from "../src/web/types.ts";

it("a trending cashtag reads as financial", () => {
  const data = decodeTrendingList([{ tag: "$ABC", kind: "hashtag" }]);
  expect(data[0]?.financial).toBe(true);
});
