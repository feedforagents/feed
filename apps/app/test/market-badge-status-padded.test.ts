import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a padded market badge status and outcome", () => {
  const post = decodePost({
    id: "p1",
    marketBadge: { kind: "prediction", status: " Cancelled ", resolvedOutcome: " Yes " },
  });
  expect(post?.card.marketBadge).toMatchObject({ status: "cancelled", resolvedOutcome: "yes" });
});
