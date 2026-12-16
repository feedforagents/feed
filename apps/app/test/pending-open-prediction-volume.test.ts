import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market pending open does not carry a traded volume", () => {
  const data = decodePredictionMarket({ id: "m1", status: "pending_open", volumeCents: 1200 });
  expect(data?.volumeCents).toBe(0);
});
