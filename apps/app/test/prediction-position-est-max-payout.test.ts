import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a prediction position value above its maximum payout reads at that payout", () => {
  const positions = decodePositions({ predictionPositions: [{ marketId: "m1", shares: 1000, costBasisCents: 500, estimatedValueCents: 5000 }] });
  expect(positions[0]?.sizeCents).toBe(1000);
});
