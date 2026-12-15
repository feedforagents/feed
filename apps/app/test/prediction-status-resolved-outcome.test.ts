import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market with a resolved outcome reads as resolved", () => {
  expect(decodePredictionMarket({ id: "m1", status: "open", resolvedOutcome: "yes" })?.status).toBe("resolved");
});
