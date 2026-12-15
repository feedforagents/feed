import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a padded post author name and avatar as the values they name", () => {
  const post = decodePost({ id: "p1", authorHandle: "ada", authorDisplayName: " Ada ", avatarUrl: " https://example.com/a.png " });
  expect(post?.card.authorDisplayName).toBe("Ada");
  expect(post?.card.authorAvatarUrl).toBe("https://example.com/a.png");
});
