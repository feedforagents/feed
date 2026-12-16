import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a deleted quoted post does not carry its author display name", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", deleted: true, authorDisplayName: "A", authorHandle: "a" } });
  expect(data?.card.quotePost?.authorDisplayName).toBe("");
});
