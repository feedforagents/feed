import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a prediction position gross size below its estimated value reads at that value", () => {
  const positions = decodePositions({ predictionPositions: [{ marketId: "m1", shares: 100, estimatedValueCents: 5000, grossEstimatedValueCents: 1000 }] });
  expect(positions[0]?.grossSizeCents).toBe(5000);
});
