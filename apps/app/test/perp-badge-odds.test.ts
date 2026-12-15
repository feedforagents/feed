import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a perp badge does not carry prediction odds", () => {
  const post = decodePost({ id: "p1", authorHandle: "a", content: "x", marketBadge: { ticker: "ABC", oddsPct: 60 } });
  expect((post?.card.marketBadge as { oddsPct?: number } | undefined)?.oddsPct).toBeUndefined();
});
