import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post repost count below its own repost reads at one", () => {
  expect(decodePost({ id: "p1", repostCount: 0, reposted: true })?.card.repostCount).toBe(1);
});
