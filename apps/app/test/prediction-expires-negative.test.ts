import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction expiry below zero reads as no expiry", () => {
  expect(decodePredictionMarket({ id: "m1", expiresAt: -1 })?.expiresAtMs).toBe(0);
});
