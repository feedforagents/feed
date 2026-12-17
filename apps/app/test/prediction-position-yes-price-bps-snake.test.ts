import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("reads a prediction position yes price sent as yes_price_bps", () => {
  const data = decodePositions({ predictionPositions: [{ marketId: "m1", shares: 100, side: "yes", yes_price_bps: 7500 }] });
  expect(data[0]?.row.markLabel).toBe("75%");
});
