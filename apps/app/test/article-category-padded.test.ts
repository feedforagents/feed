import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("read a padded article category as the category it names", () => {
  expect(decodeArticle({ id: "a1", category: " Markets " })?.category).toBe("Markets");
});
