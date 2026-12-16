import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market pending open does not carry a closes-in label", () => {
  const data = decodePredictionMarket({ id: "m1", status: "pending_open", expiresAt: 1893456000000 });
  expect(data?.card.closesIn).toBeUndefined();
});
