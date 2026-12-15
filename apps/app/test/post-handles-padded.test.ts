import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read padded post handles as the bare handles", () => {
  const post = decodePost({
    id: "p1",
    authorId: "acct1",
    authorHandle: " farhan ",
    content: "hi",
    replyToHandle: " peer ",
    repostedByHandle: " booster ",
    quotePost: { id: "q1", authorHandle: " quoted ", content: "q" },
  });
  expect(post?.card.authorHandle).toBe("farhan");
  expect(post?.card.replyToHandle).toBe("peer");
  expect(post?.card.repostedByHandle).toBe("booster");
  expect(post?.card.quotePost?.authorHandle).toBe("quoted");
});
