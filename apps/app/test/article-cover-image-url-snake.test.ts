import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("reads an article cover image sent as cover_image_url", () => {
  const data = decodeArticle({ id: "a-1", cover_image_url: "https://x/c.png" });
  expect(data?.coverImageUrl).toBe("https://x/c.png");
});
