import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("read a prediction expiry sent as an ISO timestamp", () => {
  const market = decodePredictionMarket({ id: "m1", question: "q", expiresAt: "2023-11-14T22:13:20.000Z" });
  expect(market?.expiresAtMs).toBe(1_700_000_000_000);
  expect(market?.card.closesIn).toBe("Expired");
});
