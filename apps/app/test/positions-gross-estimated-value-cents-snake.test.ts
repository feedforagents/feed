import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("reads a prediction position gross estimated value sent as gross_estimated_value_cents", () => {
  const data = decodePositions({ predictionPositions: [{ marketId: "m1", shares: 100, estimatedValueCents: 5000, gross_estimated_value_cents: 5600 }] });
  expect(data[0]?.grossSizeCents).toBe(5600);
});
