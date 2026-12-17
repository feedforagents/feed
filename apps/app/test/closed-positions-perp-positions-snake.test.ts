import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("reads closed positions perp positions sent as perp_positions", () => {
  const data = decodeClosedPositions({ perp_positions: [{ id: "p1", ticker: "BTC" }] });
  expect(data).toHaveLength(1);
  expect(data[0]?.kind).toBe("perp");
});
