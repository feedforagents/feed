import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("read a padded article source and cover image as the values they name", () => {
  const article = decodeArticle({ id: "a1", source: " Feed Wire ", imageUrl: " https://example.com/y.png " });
  expect(article?.source).toBe("Feed Wire");
  expect(article?.coverImageUrl).toBe("https://example.com/y.png");
});
