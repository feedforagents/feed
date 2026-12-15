import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction card keeps its shares when only one side has any", () => {
  const market = decodePredictionMarket({ id: "m1", yesShares: 100, noShares: 0 });
  expect((market?.card as { yesShares?: number } | undefined)?.yesShares).toBe(100);
});
