import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market awaiting proof does not carry a resolved outcome", () => {
  const data = decodePredictionMarket({ id: "m1", status: "awaiting_proof", resolvedOutcome: "YES" });
  expect(data?.card.resolvedOutcome).toBeUndefined();
});
