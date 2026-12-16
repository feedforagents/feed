import { expect, it } from "vitest";
import { decodeTrendingList } from "../src/web/types.ts";

it("a trending item does not carry a subtitle", () => {
  const data = decodeTrendingList([{ tag: "alpha", subtitle: "Secret" }]);
  expect(data[0]?.subtitle).toBeUndefined();
});
