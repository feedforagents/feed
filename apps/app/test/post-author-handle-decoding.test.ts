// spec/social/posts.md, "Story: Like, repost, follow, and block enforcement"
import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads post and quote author handles with trailing punctuation as the bare handles", () => {
  const post = (authorHandle: string, quoteHandle: string) =>
    decodePost({ id: "post-1", authorHandle, quotePost: { id: "quote-1", authorHandle: quoteHandle } })?.card;
  for (const suffix of ["!", "."]) {
    expect(post(`bob${suffix}`, `carol${suffix}`)?.authorHandle).toBe("bob");
    expect(post(`bob${suffix}`, `carol${suffix}`)?.quotePost?.authorHandle).toBe("carol");
  }
  expect(post(" bob! ", " carol! ")?.authorHandle).toBe("bob");
  expect(post("bob_", "carol_")?.authorHandle).toBe("bob_");
  expect(post("bob2", "carol2")?.quotePost?.authorHandle).toBe("carol2");
  expect(post("!!!", "!!!")?.authorHandle).toBe("unknown");
  expect(post("!!!", "!!!")?.quotePost?.authorHandle).toBe("");
});
