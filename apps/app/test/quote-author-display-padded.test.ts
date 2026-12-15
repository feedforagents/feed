import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a padded quoted post author name and avatar as the values they name", () => {
  const post = decodePost({ id: "p1", authorHandle: "ada", quotePost: { id: "q1", authorHandle: "bob", authorDisplayName: " Bob ", avatarUrl: " https://example.com/b.png ", content: "hi" } });
  expect(post?.card.quotePost?.authorDisplayName).toBe("Bob");
  expect(post?.card.quotePost?.authorAvatarUrl).toBe("https://example.com/b.png");
});
