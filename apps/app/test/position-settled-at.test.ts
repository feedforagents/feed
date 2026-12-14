import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a prediction position settled at zero is not closed", () => {
  const position = (marketId: string, settledAt: unknown) => ({ marketId, shares: 100, side: "yes", settledAt });
  const positions = decodePositions({
    predictionPositions: [
      position("m-zero", 0),
      position("m-false", false),
      position("m-time", 1_700_000_000_000),
      position("m-iso", "2026-01-02T03:04:05.000Z"),
    ],
  });
  expect(positions.map((p) => [p.marketId, p.isClosed])).toEqual([
    ["m-zero", false],
    ["m-false", false],
    ["m-time", true],
    ["m-iso", true],
  ]);
});
