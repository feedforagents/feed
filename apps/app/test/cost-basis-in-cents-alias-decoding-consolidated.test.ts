import { expect, it } from "vitest";
import { decodeClosedPositions, decodePositions } from "../src/web/types.ts";

it("reads open position cost basis sent as costBasisInCents", () => {
  const data = decodePositions({ predictionPositions: [{ marketId: "m1", shares: 100, costBasisInCents: 12345 }] });
  expect(data[0]?.costBasisCents).toBe(12345);
});

it("reads closed position cost basis sent as cost_basis_in_cents", () => {
  const data = decodeClosedPositions({ predictionPositions: [{ marketId: "m1", realizedPnlCents: 1000, cost_basis_in_cents: 4000 }] });
  expect(data[0]?.realizedPnlPct).toBe(25);
});
