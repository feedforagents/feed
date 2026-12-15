import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("a perp position entry, mark or liquidation price below zero reads as zero", () => {
  const positions = decodePositions({ perpPositions: [{ id: "p1", ticker: "BTC", entryPriceCents: -1, markPriceCents: -2, liquidationPriceCents: -3 }] });
  expect(positions[0]?.entryPriceCents).toBe(0);
  expect(positions[0]?.markPriceCents).toBe(0);
  expect(positions[0]?.liquidationPriceCents).toBe(0);
});
