import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market on manual hold does not carry a closes-in label", () => {
  const data = decodePredictionMarket({ id: "m1", status: "manual_hold", expiresAt: 1893456000000 });
  expect(data?.card.closesIn).toBeUndefined();
});
