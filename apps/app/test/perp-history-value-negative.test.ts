import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("a perp history point below zero reads at zero", () => {
  expect(decodePerpMarket({ ticker: "BTC", history: [{ label: "a", value: -5 }] })?.history[0]?.value).toBe(0);
});
