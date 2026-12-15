import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("a closed prediction realized pnl reads as payout minus cost", () => {
  const closed = decodeClosedPositions({ predictionPositions: [{ marketId: "m1", costBasisCents: 1000, payoutCents: 1500, realizedPnlCents: 0, settledAt: 1 }] });
  expect(closed[0]?.realizedPnlPts).toBe(5);
});
