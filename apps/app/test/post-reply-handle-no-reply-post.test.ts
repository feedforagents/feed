import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post with no reply post does not carry a reply-to handle", () => {
  const data = decodePost({ id: "p1", authorHandle: "a", replyToHandle: "bob" });
  expect(data?.card.replyToHandle).toBeUndefined();
});
