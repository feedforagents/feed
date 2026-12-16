import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article that is not a resolution proof does not carry a related market", () => {
  const data = decodeArticle({ id: "a1", relatedMarketId: "m1" });
  expect(data?.relatedMarketId).toBeNull();
});
