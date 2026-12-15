import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post does not read as replying to its own author handle", () => {
  const post = decodePost({ id: "p1", authorHandle: "a", content: "x", replyToHandle: "a" });
  expect(post?.card.replyToHandle).toBeUndefined();
});
