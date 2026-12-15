import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post creation time below zero reads as no time", () => {
  expect(decodePost({ id: "p1", createdAt: -1 })?.createdAtMs).toBe(0);
});
