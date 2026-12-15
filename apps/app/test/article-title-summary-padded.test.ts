import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("read a padded article title and summary as the text they name", () => {
  const article = decodeArticle({ id: "a1", title: " Title ", summary: " Summary " });
  expect(article?.title).toBe("Title");
  expect(article?.summary).toBe("Summary");
});
