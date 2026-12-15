import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("read a prediction expiry in seconds as milliseconds", () => {
  const market = decodePredictionMarket({ id: "m1", question: "q", expiresAt: 4_102_444_800 });
  expect(market?.expiresAtMs).toBe(4_102_444_800_000);
  expect(market?.card.closesIn).not.toBe("Expired");
});
