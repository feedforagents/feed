import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post like count below its own like reads at one", () => {
  expect(decodePost({ id: "p1", likeCount: 0, likedByViewer: true })?.card.likeCount).toBe(1);
});
