import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("a short perp preview liquidation price below entry does not read as its liquidation price", () => {
  const data = decodePerpPreview({ ticker: "ABC", side: "short", entryPriceCents: 10000, liquidationPriceCents: 9000 });
  expect(data?.liquidationPriceCents).toBe(0);
});
