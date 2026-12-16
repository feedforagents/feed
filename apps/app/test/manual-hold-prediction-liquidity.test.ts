import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market on manual hold does not carry liquidity", () => {
  const data = decodePredictionMarket({ id: "m1", status: "manual_hold", liquidityCents: 1200 });
  expect(data?.liquidityCents).toBe(0);
});
