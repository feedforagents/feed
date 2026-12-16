import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a resolved prediction market does not carry a closes-in label", () => {
  const data = decodePredictionMarket({ id: "m1", status: "resolved", expiresAt: Date.now() + 86400000 });
  expect(data?.card.closesIn).toBeUndefined();
});
