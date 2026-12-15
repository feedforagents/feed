import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read padded post ids and market refs as the bare values", () => {
  const post = decodePost({
    id: " p1 ",
    authorId: "acct1",
    authorHandle: "farhan",
    content: "hi",
    quotePostId: " q1 ",
    replyToPostId: " r1 ",
    marketId: " m1 ",
    ticker: " ACME ",
  });
  expect(post?.card.id).toBe("p1");
  expect(post?.card.quotePost?.id).toBe("q1");
  expect(post?.replyToPostId).toBe("r1");
  expect(post?.marketId).toBe("m1");
  expect(post?.ticker).toBe("ACME");
});
