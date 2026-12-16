import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a resolved prediction market does not carry a traded volume", () => {
  const data = decodePredictionMarket({ id: "m1", status: "resolved", volumeCents: 1200 });
  expect(data?.volumeCents).toBe(0);
});
