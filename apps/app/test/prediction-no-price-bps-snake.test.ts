import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("reads a prediction no price sent as no_price_bps", () => {
  const data = decodePredictionMarket({ id: "m-1", no_price_bps: 4000 });
  expect(data?.noPriceBps).toBe(4000);
});
