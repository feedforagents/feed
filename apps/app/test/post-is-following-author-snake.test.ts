import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post following-author flag sent as is_following_author", () => {
  const data = decodePost({ id: "p-1", is_following_author: true });
  expect(data?.card.isFollowingAuthor).toBe(true);
});
