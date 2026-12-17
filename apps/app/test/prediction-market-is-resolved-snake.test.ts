import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("reads a prediction market resolved flag sent as is_resolved", () => {
  const data = decodePredictionMarket({ id: "m1", is_resolved: true });
  expect(data?.status).toBe("resolved");
});
