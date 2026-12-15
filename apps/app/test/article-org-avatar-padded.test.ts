import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("read a padded article org avatar URL as the bare URL", () => {
  const article = decodeArticle({ id: "a1", authorOrgAvatarUrl: " https://example.com/a.png " });
  expect(article?.orgAvatarUrl).toBe("https://example.com/a.png");
});
