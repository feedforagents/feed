import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post the viewer liked does not read as having no likes", () => {
  expect(decodePost({ id: "p1", likeCount: 0, likedByViewer: true })?.card.likeCount).toBe(1);
});
