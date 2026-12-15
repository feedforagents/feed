import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("your own post does not read as following, muting or blocking its author", () => {
  const post = decodePost({ id: "p1", authorId: "v1", authorHandle: "v", content: "x", isFollowingAuthor: true, isMutedAuthor: true, isBlockedAuthor: true }, "v1");
  expect(post?.card.isFollowingAuthor).toBe(false);
  expect(post?.card.isMutedAuthor).toBe(false);
  expect(post?.card.isBlockedAuthor).toBe(false);
});
