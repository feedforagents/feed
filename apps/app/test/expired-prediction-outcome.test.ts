import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("an expired prediction market does not carry a resolved outcome", () => {
  const data = decodePredictionMarket({ id: "m1", status: "expired", resolvedOutcome: "YES" });
  expect(data?.card.resolvedOutcome).toBeUndefined();
});
