import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("read a padded closed position side as the side it names", () => {
  const closed = decodeClosedPositions({
    predictionPositions: [{ marketId: "m1", side: " No ", settledAt: 2000 }],
    perpPositions: [{ id: "p1", ticker: "ABC", side: " Short ", closedAt: 1000 }],
  });
  expect(closed.map((c) => c.side)).toEqual(["NO", "Short"]);
});
