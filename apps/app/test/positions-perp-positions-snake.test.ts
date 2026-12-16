import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("reads positions perp positions sent as perp_positions", () => {
  const data = decodePositions({ perp_positions: [{ id: "p1", ticker: "BTC" }] });
  expect(data).toHaveLength(1);
  expect(data[0]?.marketId).toBe("BTC");
});
