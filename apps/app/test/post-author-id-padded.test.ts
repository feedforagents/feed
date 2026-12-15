import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a padded post author id as the bare id", () => {
  const post = decodePost(
    { id: "p1", authorId: " acct1 ", authorHandle: "farhan", content: "hi" },
    "acct1",
  );
  expect(post?.authorId).toBe("acct1");
  expect(post?.card.isOwn).toBe(true);
});
