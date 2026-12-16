import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market awaiting proof does not carry a traded volume", () => {
  const data = decodePredictionMarket({ id: "m1", status: "awaiting_proof", volumeCents: 1200 });
  expect(data?.volumeCents).toBe(0);
});
