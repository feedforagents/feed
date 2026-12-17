import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("reads positions prediction positions sent as prediction_positions", () => {
  const data = decodePositions({ prediction_positions: [{ marketId: "m1", shares: 100 }] });
  expect(data).toHaveLength(1);
  expect(data[0]?.marketId).toBe("m1");
});
