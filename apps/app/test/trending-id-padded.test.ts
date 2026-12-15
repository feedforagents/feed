import { expect, it } from "vitest";
import { decodeTrendingList } from "../src/web/types.ts";

it("read a padded trending id as the bare id", () => {
  const items = decodeTrendingList([{ id: " t1 ", tag: "feed" }]);
  expect(items[0]?.id).toBe("t1");
});
