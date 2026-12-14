import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("a closed position sent twice reads once in the wallet history", () => {
  const pred = { marketId: "m1", side: "yes", costBasisCents: 1000, payoutCents: 1500, settledAt: 1000 };
  const perp = { id: "c1", ticker: "ACME", side: "long", marginCents: 1000, realizedPnlCents: 500, closedAt: 2000 };
  const closed = decodeClosedPositions({
    predictionPositions: [pred, pred],
    perpPositions: [perp, perp],
  });
  expect(closed).toHaveLength(2);
  expect(closed.map((c) => c.kind).sort()).toEqual(["perp", "prediction"]);
});
