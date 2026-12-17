import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("reads a prediction market odds percent sent as odds_pct", () => {
  const data = decodePredictionMarket({ id: "m1", odds_pct: 75 });
  expect(data?.yesPriceBps).toBe(7500);
});
