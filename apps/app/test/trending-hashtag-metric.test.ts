import { expect, it } from "vitest";
import { decodeTrendingList } from "../src/web/types.ts";

it("a trending hashtag does not carry a market metric", () => {
  const data = decodeTrendingList([{ tag: "news", kind: "hashtag", metric: "+5%" }]);
  expect(data[0]?.metric).toBeUndefined();
});
