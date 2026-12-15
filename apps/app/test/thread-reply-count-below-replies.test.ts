import { expect, it } from "vitest";
import { decodePostThread } from "../src/web/types.ts";

it("a thread reply count below its listed replies reads at the listed count", () => {
  const thread = decodePostThread({ post: { id: "p1", replyCount: 0 }, replies: [{ id: "r1" }, { id: "r2" }] });
  expect(thread?.post.card.replyCount).toBe(2);
});
