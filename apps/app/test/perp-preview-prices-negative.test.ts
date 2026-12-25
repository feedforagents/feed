import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("perp preview entry, liquidation, index and mark prices below zero read as zero", () => {
  const preview = decodePerpPreview({ ticker: "BTC", entryPriceCents: -1, liquidationPriceCents: -2, indexPriceCents: -3, preMarkPriceCents: -4 });
  expect(preview?.entryPriceCents).toBe(0);
  expect(preview?.liquidationPriceCents).toBe(0);
  expect(preview?.indexPriceCents).toBe(0);
  expect(preview?.preMarkPriceCents).toBe(0);
});
