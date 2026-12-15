import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a prediction position gross size below zero reads as zero", () => {
  const positions = decodePositions({ predictionPositions: [{ marketId: "m1", side: "yes", shares: 100, costBasisCents: 50, grossEstimatedValueCents: -100 }] });
  expect(positions[0]?.grossSizeCents).toBe(0);
});
