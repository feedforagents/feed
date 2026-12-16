import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("reads a prediction yes price sent as yes_price_bps", () => {
  const data = decodePredictionMarket({ id: "m-1", yes_price_bps: 6000 });
  expect(data?.yesPriceBps).toBe(6000);
});
