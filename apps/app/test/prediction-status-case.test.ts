import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("read a prediction market status case-insensitively", () => {
  expect(decodePredictionMarket({ id: "m1", status: "OPEN" })?.card.phase).toBe("Trading");
  expect(decodePredictionMarket({ id: "m2", status: "RESOLVED" })?.card.phase).toBe("Resolved");
  expect(decodePredictionMarket({ id: "m3", status: "Expired" })?.card.phase).toBe("AwaitingProof");
  expect(decodePredictionMarket({ id: "m4", status: "CANCELLED", resolved: true })?.card.phase).toBe("Cancelled");
});
