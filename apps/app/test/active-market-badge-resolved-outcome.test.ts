import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("an active market badge does not carry a resolved outcome", () => {
  const data = decodePost({ id: "p1", authorHandle: "a", marketBadge: { kind: "prediction", marketId: "m1", status: "active", resolvedOutcome: "yes" } });
  expect(data?.card.marketBadge?.kind === "prediction" ? data.card.marketBadge.resolvedOutcome : "wrong").toBeNull();
});
