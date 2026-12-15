import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a deleted quoted post does not carry its content", () => {
  const post = decodePost({ id: "p1", authorHandle: "a", content: "x", quotePost: { id: "q1", authorHandle: "b", deleted: true, content: "gone" } });
  expect(post?.card.quotePost?.content).toBe("");
});
