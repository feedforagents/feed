import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a market badge close time sent as an ISO timestamp", () => {
  const closesAt = new Date(Date.now() + 2 * 86_400_000).toISOString();
  const post = decodePost({
    id: "p1",
    authorHandle: "farhan",
    content: "hi",
    marketBadge: { kind: "prediction", marketId: "m1", question: "q", yesPct: 60, closesAt },
  });
  expect(post?.card.marketBadge?.kind).toBe("prediction");
  if (post?.card.marketBadge?.kind === "prediction") {
    expect(post.card.marketBadge.closesAt).toMatch(/^\d+d$/u);
  }
});
