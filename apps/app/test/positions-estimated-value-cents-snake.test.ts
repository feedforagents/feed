import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("reads a prediction position estimated value sent as estimated_value_cents", () => {
  const data = decodePositions({ predictionPositions: [{ marketId: "m1", shares: 100, cost_basis_cents: 4000, estimated_value_cents: 5500 }] });
  expect(data[0]?.sizeCents).toBe(5500);
});
