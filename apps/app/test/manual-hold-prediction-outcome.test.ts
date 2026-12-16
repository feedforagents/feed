import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market on manual hold does not carry a resolved outcome", () => {
  const data = decodePredictionMarket({ id: "m1", status: "manual_hold", resolvedOutcome: "NO" });
  expect(data?.card.resolvedOutcome).toBeUndefined();
});
