import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a prediction badge does not carry a perp ticker", () => {
  const post = decodePost({ id: "p1", authorHandle: "a", content: "x", marketBadge: { kind: "prediction", marketId: "m1", ticker: "ABC", question: "Q?" } });
  expect(post?.card.marketBadge?.ticker).toBe("");
});
