import { expect, it } from "vitest";
import { decodeTrendingList } from "../src/web/types.ts";

it("read a padded trending subtitle as the subtitle it names", () => {
  const items = decodeTrendingList([{ tag: "feed", subtitle: " 1 posts " }]);
  expect(items[0]?.subtitle).toBe("1 post");
});
