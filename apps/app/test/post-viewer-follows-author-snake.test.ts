import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post following-author flag sent as viewer_follows_author", () => {
  const data = decodePost({ id: "p-1", viewer_follows_author: true });
  expect(data?.card.isFollowingAuthor).toBe(true);
});
