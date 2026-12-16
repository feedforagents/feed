import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("reads a prediction no probability sent as no_probability_bps", () => {
  const data = decodePredictionMarket({ id: "m1", no_probability_bps: 3800 });
  expect(data?.noPriceBps).toBe(3800);
});
