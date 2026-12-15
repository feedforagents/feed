import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post engagement count that is not a count reads as a count", () => {
  const post = decodePost({ id: "p1", likeCount: -2.5, repostCount: 3.9, replyCount: -1 });
  expect(post?.card.likeCount).toBe(0);
  expect(post?.card.repostCount).toBe(3);
  expect(post?.card.replyCount).toBe(0);
});
