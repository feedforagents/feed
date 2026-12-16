import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a resolved prediction market does not carry liquidity", () => {
  const data = decodePredictionMarket({ id: "m1", status: "resolved", liquidityCents: 1200 });
  expect(data?.liquidityCents).toBe(0);
});
