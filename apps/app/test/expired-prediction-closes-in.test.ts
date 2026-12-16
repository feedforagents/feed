import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("an expired prediction market does not carry a closes-in label", () => {
  const data = decodePredictionMarket({ id: "m1", status: "expired", expiresAt: 1893456000000 });
  expect(data?.card.closesIn).toBeUndefined();
});
