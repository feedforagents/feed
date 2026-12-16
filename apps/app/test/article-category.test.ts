import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article does not carry a category", () => {
  const data = decodeArticle({ id: "a-1", category: "Secret" });
  expect(data?.category).toBeUndefined();
});
