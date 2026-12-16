import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a deleted quoted post does not read as npc parody", () => {
  const post = decodePost({ id: "p1", authorHandle: "a", content: "x", quotePost: { id: "q1", authorHandle: "b", deleted: true, isParody: true, content: "gone" } });
  expect(post?.card.quotePost?.isNpcParody).toBe(false);
});
