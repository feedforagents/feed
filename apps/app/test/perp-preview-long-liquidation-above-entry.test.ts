import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("a long perp preview liquidation price above entry does not read as its liquidation price", () => {
  const data = decodePerpPreview({ ticker: "ABC", side: "long", entryPriceCents: 10000, liquidationPriceCents: 11000 });
  expect(data?.liquidationPriceCents).toBe(0);
});
