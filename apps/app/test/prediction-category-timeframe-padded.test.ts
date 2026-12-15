import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("read a padded prediction market category and timeframe as the values they name", () => {
  const market = decodePredictionMarket({ id: "m1", category: " markets ", timeframe: " 1d " });
  expect(market?.category).toBe("markets");
  expect(market?.card.timeframe).toBe("1d");
});
