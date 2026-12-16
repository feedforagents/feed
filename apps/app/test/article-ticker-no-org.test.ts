import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article with no organization does not carry a ticker", () => {
  const data = decodeArticle({ id: "a1", ticker: "ABC" });
  expect(data?.ticker).toBeUndefined();
});
