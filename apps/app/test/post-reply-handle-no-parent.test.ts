import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post with no parent does not carry a reply handle", () => {
  const data = decodePost({ id: "p1", replyToHandle: "bob" });
  expect(data?.card.replyToHandle).toBeUndefined();
});
