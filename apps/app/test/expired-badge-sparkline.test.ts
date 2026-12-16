import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("an expired market badge does not carry a price sparkline", () => {
  const data = decodePost({ id: "p1", authorHandle: "a", marketBadge: { kind: "prediction", marketId: "m1", status: "expired", sparkline: [0.4, 0.5] } });
  expect(data?.card.marketBadge?.kind === "prediction" ? data.card.marketBadge.sparkline : "x").toBeUndefined();
});
