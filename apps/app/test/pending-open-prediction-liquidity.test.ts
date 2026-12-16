import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market pending open does not carry liquidity", () => {
  const data = decodePredictionMarket({ id: "m1", status: "pending_open", liquidityCents: 1200 });
  expect(data?.liquidityCents).toBe(0);
});
