import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("read a padded open position side as the side it names", () => {
  const positions = decodePositions({
    predictionPositions: [{ marketId: "m1", shares: 100, side: " No " }],
    perpPositions: [{ id: "p1", ticker: "ABC", side: " Short " }],
  });
  expect(positions.map((p) => p.rawSide)).toEqual(["no", "short"]);
});
