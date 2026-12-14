import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a position sent twice reads once in the portfolio", () => {
  const positions = decodePositions({
    predictionPositions: [
      { marketId: "m1", side: "yes", shares: 500, costBasisCents: 250 },
      { marketId: "m1", side: "yes", shares: 500, costBasisCents: 250 },
      { marketId: "m1", side: "no", shares: 200, costBasisCents: 100 },
    ],
    perpPositions: [
      { id: "perp1", ticker: "BTC", side: "long", sizeCents: 1000, marginCents: 500 },
      { id: "perp1", ticker: "BTC", side: "long", sizeCents: 1000, marginCents: 500 },
    ],
  });
  expect(positions.map((p) => p.row.id)).toEqual(["pred:m1:yes", "pred:m1:no", "perp1"]);
});
