import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a cancelled prediction market does not carry liquidity", () => {
  const data = decodePredictionMarket({ id: "m1", status: "cancelled", liquidityCents: 1200 });
  expect(data?.liquidityCents).toBe(0);
});
