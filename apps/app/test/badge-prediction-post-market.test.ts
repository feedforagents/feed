import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a prediction badge on a post reads with the post market id", () => {
  const post = decodePost({ id: "p1", authorHandle: "a", content: "x", marketId: "m1", marketBadge: { kind: "prediction", marketId: "m2", question: "Q" } });
  expect((post?.card.marketBadge as { marketId?: string } | undefined)?.marketId).toBe("m1");
});
