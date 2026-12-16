import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("reads a closed prediction payout sent as payout_cents", () => {
  const data = decodeClosedPositions({ predictionPositions: [{ marketId: "m1", cost_basis_cents: 4000, payout_cents: 6500, settled_at: 1 }] });
  expect(data[0]?.realizedPnlPts).toBe(25);
});
