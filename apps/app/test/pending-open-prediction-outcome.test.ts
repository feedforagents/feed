import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market pending open does not carry a resolved outcome", () => {
  const data = decodePredictionMarket({ id: "m1", status: "pending_open", resolvedOutcome: "YES" });
  expect(data?.card.resolvedOutcome).toBeUndefined();
});
