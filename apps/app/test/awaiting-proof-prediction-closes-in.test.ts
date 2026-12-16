import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market awaiting proof does not carry a closes-in label", () => {
  const data = decodePredictionMarket({ id: "m1", status: "awaiting_proof", expiresAt: 1893456000000 });
  expect(data?.card.closesIn).toBeUndefined();
});
