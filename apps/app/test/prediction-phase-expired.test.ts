import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market past its expiry no longer reads as trading", () => {
  expect(decodePredictionMarket({ id: "m1", status: "open", expiresAt: Date.now() - 1000 })?.card.phase).toBe("AwaitingProof");
});
