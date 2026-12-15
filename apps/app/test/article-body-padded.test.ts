import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("read a padded article body as the body it names", () => {
  const article = decodeArticle({ id: "a1", body: " body " });
  expect(article?.body).toBe("body");
});
