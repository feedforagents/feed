import { expect, it } from "vitest";
import { decodeTrendingList } from "../src/web/types.ts";

it("a trending post count sent as post_count reads in the subtitle", () => {
  expect(decodeTrendingList([{ tag: "x", post_count: 5 }])[0]?.subtitle).toBe("5 posts");
});
