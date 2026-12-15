import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("the viewer does not read as following, muting or blocking themselves", () => {
  const post = decodePost({ id: "p1", authorId: "v1", isFollowingAuthor: true, isMutedAuthor: true, isBlockedAuthor: true }, "v1");
  expect(post?.card.isFollowingAuthor).toBe(false);
  expect(post?.card.isMutedAuthor).toBe(false);
  expect(post?.card.isBlockedAuthor).toBe(false);
});
