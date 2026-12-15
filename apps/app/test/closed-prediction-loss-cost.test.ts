import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("a closed prediction loss beyond its cost reads at the cost lost", () => {
  const closed = decodeClosedPositions({ predictionPositions: [{ marketId: "m1", costBasisCents: 100, realizedPnlCents: -500 }] });
  expect(closed[0]?.realizedPnlPts).toBe(-1);
});
