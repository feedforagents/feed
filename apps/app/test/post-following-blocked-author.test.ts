import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post by a blocked author does not read as followed", () => {
  const data = decodePost({ id: "p1", viewerFollows: true, viewerBlocks: true });
  expect(data?.card.isFollowingAuthor).toBe(false);
});
