import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a cancelled prediction market does not carry a yes or no resolved outcome", () => {
  const data = decodePredictionMarket({ id: "m1", status: "cancelled", resolvedOutcome: "YES" });
  expect(data?.card.resolvedOutcome).toBeUndefined();
});
