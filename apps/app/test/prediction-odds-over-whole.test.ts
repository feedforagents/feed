import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("prediction yes and no odds together do not read past the whole market", () => {
  expect(decodePredictionMarket({ id: "m1", yesPriceBps: 6000, noPriceBps: 6000 })?.noPriceBps).toBe(4000);
});
