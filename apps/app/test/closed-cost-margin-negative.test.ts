import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("a closed position cost or margin below zero does not drive its return", () => {
  const closed = decodeClosedPositions({ predictionPositions: [{ marketId: "m1", costBasisCents: -500, realizedPnlCents: 100 }], perpPositions: [{ ticker: "BTC", marginCents: -300, realizedPnlCents: 100 }] });
  expect(closed[0]?.realizedPnlPct).toBe(0);
  expect(closed[1]?.realizedPnlPct).toBe(0);
});
