import { expect, it } from "vitest";
import { decodeTrendingList } from "../src/web/types.ts";

it("a trending hashtag does not read as financial", () => {
  const data = decodeTrendingList([{ tag: "news", kind: "hashtag", financial: true }]);
  expect(data[0]?.financial).toBe(false);
});
