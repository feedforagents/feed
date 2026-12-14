import { expect, it } from "vitest";
import { decodePosts } from "../src/web/types.ts";

it("a post sent twice reads once in the feed", () => {
  const posts = decodePosts([
    { id: "p1", authorHandle: "alice", content: "first" },
    { id: "p1", authorHandle: "alice", content: "second" },
    { id: "p2", authorHandle: "bob", content: "other" },
  ]);
  expect(posts.map((p) => p.card.id)).toEqual(["p1", "p2"]);
  expect(posts[0]?.card.content).toBe("first");
});
