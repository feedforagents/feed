import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a long perp position liquidation price above entry does not read as its liquidation price", () => {
  const data = decodePositions({ perpPositions: [{ id: "p1", ticker: "ABC", side: "long", entryPriceCents: 10000, liquidationPriceCents: 11000 }] });
  expect(data[0]?.liquidationPriceCents).toBe(0);
});
