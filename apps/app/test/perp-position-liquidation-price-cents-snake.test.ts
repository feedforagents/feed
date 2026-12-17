import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("reads a perp position liquidation price sent as liquidation_price_cents", () => {
  const data = decodePositions({ perpPositions: [{ id: "x1", ticker: "BTC", liquidation_price_cents: 54321 }] });
  expect(data[0]?.liquidationPriceCents).toBe(54321);
});
