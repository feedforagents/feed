import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("an expired prediction market does not carry liquidity", () => {
  const data = decodePredictionMarket({ id: "m1", status: "expired", liquidityCents: 1200 });
  expect(data?.liquidityCents).toBe(0);
});
