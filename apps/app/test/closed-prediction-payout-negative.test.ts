import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("a closed prediction payout below zero does not drive its realized pnl", () => {
  const closed = decodeClosedPositions({ predictionPositions: [{ marketId: "m1", side: "yes", costBasisCents: 50, payoutCents: -100, settledAt: 1 }] });
  expect(closed[0]?.realizedPnlPts).toBe(-0.5);
});
