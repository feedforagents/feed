import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post reposted by its own author does not read as reposted by them", () => {
  const post = decodePost({ id: "p1", authorHandle: "a", content: "x", repostedByHandle: "a" });
  expect(post?.card.repostedByHandle).toBeUndefined();
});
