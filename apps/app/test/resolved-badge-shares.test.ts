import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a resolved market badge does not carry yes or no shares", () => {
  const data = decodePost({ id: "p1", authorHandle: "a", marketBadge: { kind: "prediction", marketId: "m1", status: "resolved", yesShares: 5, noShares: 3 } });
  expect(data?.card.marketBadge?.kind === "prediction" ? data.card.marketBadge.yesShares : "x").toBeUndefined();
  expect(data?.card.marketBadge?.kind === "prediction" ? data.card.marketBadge.noShares : "x").toBeUndefined();
});
