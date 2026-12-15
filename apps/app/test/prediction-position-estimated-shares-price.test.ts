import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a prediction position estimated value below shares times price reads at their product", () => {
  const positions = decodePositions({ predictionPositions: [{ marketId: "m1", side: "yes", shares: 10000, yesPriceBps: 5000, costBasisCents: 4000, estimatedValueCents: 0 }] });
  expect(positions[0]?.sizeCents).toBe(5000);
});
