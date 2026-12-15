import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("post like, repost and reply counts that are negative or fractional read as whole counts", () => {
  const post = decodePost({ id: "p1", likeCount: -2, repostCount: 2.7, replyCount: -1 });
  expect(post?.card.likeCount).toBe(0);
  expect(post?.card.repostCount).toBe(2);
  expect(post?.card.replyCount).toBe(0);
});
