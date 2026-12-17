import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("reads an article cover image sent as image_url", () => {
  const data = decodeArticle({ id: "a1", image_url: "https://example.com/cover.png" });
  expect(data?.coverImageUrl).toBe("https://example.com/cover.png");
});
