import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("reads a prediction market yes percent sent as yes_pct", () => {
  const data = decodePredictionMarket({ id: "m1", yes_pct: 75 });
  expect(data?.yesPriceBps).toBe(7500);
});
