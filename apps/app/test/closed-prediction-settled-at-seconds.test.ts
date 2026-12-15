import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("read a closed prediction settled-at in seconds as milliseconds", () => {
  const closed = decodeClosedPositions({
    predictionPositions: [{ marketId: "m1", side: "yes", settledAt: 1_700_000_000 }],
  });
  expect(closed[0]?.closedAtLabel).toMatch(/^2023-11-1[45]$/u);
});
