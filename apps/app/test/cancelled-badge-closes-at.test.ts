import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a cancelled market badge does not carry a closing time", () => {
  const data = decodePost({ id: "p1", authorHandle: "a", marketBadge: { kind: "prediction", marketId: "m1", status: "cancelled", closesAt: Date.now() + 86400000 } });
  expect(data?.card.marketBadge?.kind === "prediction" ? data.card.marketBadge.closesAt : "x").toBeUndefined();
});
