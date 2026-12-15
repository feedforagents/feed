import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read numeric-string market badge odds as the numbers they name", () => {
  const post = decodePost({
    id: "p1",
    authorHandle: "farhan",
    content: "hi",
    marketBadge: { kind: "prediction", marketId: "m1", question: "q", yesPct: "73" },
  });
  const badge = post?.card.marketBadge;
  if (!badge || badge.kind !== "prediction") throw new Error("expected a prediction badge");
  expect(badge.oddsPct).toBe(73);
  const perp = decodePost({
    id: "p2",
    authorHandle: "farhan",
    content: "hi",
    marketBadge: { kind: "perp", ticker: "ABC", changePct: "2.5" },
  });
  const perpBadge = perp?.card.marketBadge;
  if (!perpBadge || perpBadge.kind !== "perp") throw new Error("expected a perp badge");
  expect(perpBadge.changePct).toBe(2.5);
});
