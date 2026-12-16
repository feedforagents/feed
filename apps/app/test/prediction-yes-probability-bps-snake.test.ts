import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("reads a prediction yes probability sent as yes_probability_bps", () => {
  const data = decodePredictionMarket({ id: "m1", yes_probability_bps: 6200 });
  expect(data?.yesPriceBps).toBe(6200);
});
