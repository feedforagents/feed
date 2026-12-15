import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a post created-at in seconds as milliseconds", () => {
  const post = decodePost({ id: "p1", authorHandle: "farhan", content: "hi", createdAt: 1_700_000_000 });
  expect(post?.createdAtMs).toBe(1_700_000_000_000);
  const ms = decodePost({ id: "p2", authorHandle: "farhan", content: "hi", createdAt: 1_700_000_000_000 });
  expect(ms?.createdAtMs).toBe(1_700_000_000_000);
});
