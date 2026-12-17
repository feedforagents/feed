import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("reads a prediction position no price sent as no_price_bps", () => {
  const data = decodePositions({ predictionPositions: [{ marketId: "m1", shares: 100, side: "no", no_price_bps: 2500 }] });
  expect(data[0]?.row.markLabel).toBe("25%");
});
