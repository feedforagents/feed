import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market that is not resolved does not carry a resolution article", () => {
  const data = decodePredictionMarket({ id: "m1", status: "open", resolutionArticleId: "a1" });
  expect(data?.resolutionArticleId).toBeNull();
});
