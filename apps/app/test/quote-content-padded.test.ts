import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read padded quoted post content as the text it names", () => {
  const post = decodePost({ id: "p1", quotePost: { id: "q1", content: " quoted " } });
  expect(post?.card.quotePost?.content).toBe("quoted");
});
