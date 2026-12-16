import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a prediction position with a settled-at of zero does not read as closed", () => {
  const data = decodePositions({ predictionPositions: [{ marketId: "m1", shares: 100, settledAt: 0 }] });
  expect(data[0]?.isClosed).toBe(false);
});
