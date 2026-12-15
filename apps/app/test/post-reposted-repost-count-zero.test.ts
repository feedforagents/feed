import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post the viewer reposted does not read as having no reposts", () => {
  expect(decodePost({ id: "p1", repostCount: 0, repostedByViewer: true })?.card.repostCount).toBe(1);
});
