import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post does not read as quoting itself", () => {
  const post = decodePost({ id: "p1", authorHandle: "a", content: "x", quotePost: { id: "p1", authorHandle: "a", content: "x" } });
  expect(post?.card.quotePost).toBeUndefined();
});
