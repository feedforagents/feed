import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market that is not resolved does not carry a resolution proof", () => {
  const data = decodePredictionMarket({ id: "m1", status: "open", resolutionProof: "proof" });
  expect(data?.resolutionProof).toBeNull();
});
