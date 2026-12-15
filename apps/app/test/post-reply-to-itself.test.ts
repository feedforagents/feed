import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post does not read as replying to itself", () => {
  expect(decodePost({ id: "p1", authorHandle: "a", content: "x", replyToPostId: "p1" })?.replyToPostId).toBeNull();
});
