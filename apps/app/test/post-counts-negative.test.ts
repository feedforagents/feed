import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("post engagement counts that are negative read as zero", () => {
  const post = decodePost({ id: "p1", likeCount: -1, repostCount: -2, replyCount: -3 });
  expect(post?.card.likeCount).toBe(0);
  expect(post?.card.repostCount).toBe(0);
  expect(post?.card.replyCount).toBe(0);
});
