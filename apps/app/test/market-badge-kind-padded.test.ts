import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a padded market badge kind as the kind it names", () => {
  const post = decodePost({ id: "p1", content: "hi", marketBadge: { kind: " prediction ", marketId: "m1", question: "Up?" } });
  expect(post?.card.marketBadge?.kind).toBe("prediction");
});
