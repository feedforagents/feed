import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market on manual hold does not carry a traded volume", () => {
  const data = decodePredictionMarket({ id: "m1", status: "manual_hold", volumeCents: 1200 });
  expect(data?.volumeCents).toBe(0);
});
