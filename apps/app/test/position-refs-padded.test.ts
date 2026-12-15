import { expect, it } from "vitest";
import { decodeClosedPositions, decodePositions } from "../src/web/types.ts";

it("read padded position market refs as the bare values", () => {
  const open = decodePositions({
    predictionPositions: [{ marketId: " m1 ", shares: 100, side: "yes" }],
    perpPositions: [{ id: " pos1 ", ticker: " ACME ", side: "long" }],
  });
  expect(open[0]?.marketId).toBe("m1");
  expect(open[0]?.row.id).toBe("pred:m1:yes");
  expect(open[1]?.marketId).toBe("ACME");
  expect(open[1]?.row.id).toBe("pos1");
  const closed = decodeClosedPositions({
    predictionPositions: [{ marketId: " m1 ", side: "yes" }],
    perpPositions: [{ id: " pos2 ", ticker: " ACME " }],
  });
  expect(closed.map((c) => c.id)).toContain("pos2");
  expect(closed.map((c) => c.marketLabel)).toContain("$ACME Perp");
});
