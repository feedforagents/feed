import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a prediction position cost or value below zero reads as zero", () => {
  const positions = decodePositions({ predictionPositions: [{ marketId: "m1", shares: 100, costBasisCents: -100, estimatedValueCents: -200, grossEstimatedValueCents: -300 }] });
  expect(positions[0]?.costBasisCents).toBe(0);
  expect(positions[0]?.sizeCents).toBe(0);
  expect(positions[0]?.grossSizeCents).toBe(0);
});
