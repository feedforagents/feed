import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a quoted post that is the post itself does not read as a quote", () => {
  const post = decodePost({ id: "p1", authorHandle: "a", content: "x", quotePost: { id: "p1", authorHandle: "a", content: "x" } });
  expect(post?.card.quotePost).toBeUndefined();
});
