import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a settled prediction position does not read with an open market status", () => {
  const data = decodePositions({ predictionPositions: [{ marketId: "m1", shares: 100, side: "yes", settledAt: 123, marketStatus: "open" }] });
  expect(data[0]?.isClosed).toBe(true);
  expect(data[0]?.marketStatus).toBe("resolved");
});
