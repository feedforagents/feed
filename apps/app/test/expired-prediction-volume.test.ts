import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("an expired prediction market does not carry a traded volume", () => {
  const data = decodePredictionMarket({ id: "m1", status: "expired", volumeCents: 1200 });
  expect(data?.volumeCents).toBe(0);
});
