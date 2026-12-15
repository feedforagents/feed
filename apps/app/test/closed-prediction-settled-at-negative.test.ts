import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("a closed prediction settled-at below zero reads as no time", () => {
  const rows = decodeClosedPositions({ predictionPositions: [{ marketId: "m", side: "yes", settledAt: -1 }] });
  expect(rows[0]?.id).toBe("closed-pred:m:YES:0:0");
});
