import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a quoted post author avatar sent as author_avatar_url", () => {
  const data = decodePost({ id: "p-1", quotePost: { id: "q-1", author_avatar_url: "https://x/a.png" } });
  expect(data?.card.quotePost?.authorAvatarUrl).toBe("https://x/a.png");
});
