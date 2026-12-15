import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a post created-at sent as an ISO timestamp", () => {
  const post = decodePost({ id: "p1", authorHandle: "farhan", content: "hi", createdAt: "2023-11-14T22:13:20.000Z" });
  expect(post?.createdAtMs).toBe(1_700_000_000_000);
  expect(post?.card.createdAt).toMatch(/^2023-11-1[45]$/u);
});
