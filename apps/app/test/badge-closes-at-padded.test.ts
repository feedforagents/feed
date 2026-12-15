import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a padded market badge close label as the time it names", () => {
  const post = decodePost({ id: "p1", marketBadge: { kind: "prediction", question: "Q?", closesAt: " 2d " } });
  expect(post?.card.marketBadge).toMatchObject({ closesAt: "2d" });
});
