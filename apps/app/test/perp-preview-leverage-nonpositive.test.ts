import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("a perp preview leverage that is not positive reads as 1x", () => {
  expect(decodePerpPreview({ ticker: "BTC", leverage: 0 })?.leverage).toBe(1);
  expect(decodePerpPreview({ ticker: "BTC", leverage: -2 })?.leverage).toBe(1);
});
