import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("reads a prediction market no percent sent as no_pct", () => {
  const data = decodePredictionMarket({ id: "m1", no_pct: 25 });
  expect(data?.noPriceBps).toBe(2500);
});
