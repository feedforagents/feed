import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a cancelled market badge does not carry a traded volume", () => {
  const data = decodePost({ id: "p1", authorHandle: "a", marketBadge: { kind: "prediction", marketId: "m1", status: "cancelled", volumePts: 12 } });
  expect(data?.card.marketBadge?.kind === "prediction" ? data.card.marketBadge.volumePts : "x").toBeUndefined();
});
