import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("reads a prediction position settled time sent as settled_at", () => {
  const data = decodePositions({ predictionPositions: [{ marketId: "m1", shares: 100, settled_at: 1700000000000 }] });
  expect(data[0]?.isClosed).toBe(true);
});
