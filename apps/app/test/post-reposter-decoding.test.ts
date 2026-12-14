// spec/social/posts.md, "Story: Like, repost, follow, and block enforcement"
import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a reposter handle and name with trailing punctuation as the bare values", () => {
  const card = (repostedByHandle: string, repostedByName: string) =>
    decodePost({ id: "post-1", repostedByHandle, repostedByName })?.card;
  for (const suffix of ["!", "."]) {
    expect(card(`bob${suffix}`, `Bob Trader${suffix}`)?.repostedBy).toEqual({ name: "Bob Trader", handle: "bob" });
  }
  expect(card(" bob! ", " café! ")?.repostedBy).toEqual({ name: "café", handle: "bob" });
  expect(card("bob_", "cafe\u0301!")?.repostedBy).toEqual({ name: "cafe\u0301", handle: "bob_" });
  expect(card("bob2", "Bob2")?.repostedBy).toEqual({ name: "Bob2", handle: "bob2" });
  expect(card("@bob", "Bob (CEO)")?.repostedBy).toEqual({ name: "Bob (CEO)", handle: "bob" });
  expect(card("-bob!", "Bob")?.repostedBy).toEqual({ name: "Bob", handle: "bob" });
  expect(card("bob", "!!!")?.repostedBy).toEqual({ name: "bob", handle: "bob" });
  expect(card("!!!", "Bob")?.repostedBy).toBeUndefined();
});
