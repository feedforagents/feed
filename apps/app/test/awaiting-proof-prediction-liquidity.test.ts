import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market awaiting proof does not carry liquidity", () => {
  const data = decodePredictionMarket({ id: "m1", status: "awaiting_proof", liquidityCents: 1200 });
  expect(data?.liquidityCents).toBe(0);
});
