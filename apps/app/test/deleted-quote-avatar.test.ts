import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a deleted quoted post does not carry its author avatar", () => {
  const data = decodePost({ id: "p1", authorHandle: "a", quotePost: { id: "p2", authorHandle: "b", deleted: true, avatarUrl: "https://example.com/a.png" } });
  expect(data?.card.quotePost?.authorAvatarUrl).toBeUndefined();
});
